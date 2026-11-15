import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { hasActiveSubscriptionFor } from "@/lib/subscription";
import { submitVatReturnToHmrc } from "@/lib/hmrc/vat-client";
import { sendEmail, renderEmailLayout } from "@/lib/email";
import { formatDate } from "@/lib/format";

// Real HMRC MTD VAT submission when NEXT_PUBLIC_HMRC_LIVE is on and the user has
// connected their HMRC account (see /dashboard/connect-hmrc). Until then, this just
// records the return locally with an internal TC-VAT-xxxx reference - the UI is
// explicit that direct HMRC submission isn't live yet, so nothing here claims to be
// a real filing when it isn't.
const submitSchema = z.object({
  periodKey: z.string().min(1),
  box1: z.number(),
  box2: z.number(),
  box4: z.number(),
  box6: z.number(),
  box7: z.number(),
  box8: z.number(),
  box9: z.number(),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!(await hasActiveSubscriptionFor(session.user.id, "vat"))) {
    return NextResponse.json({ error: "An active VAT or Bundle subscription is required to submit a return.", code: "SUBSCRIPTION_REQUIRED" }, { status: 402 });
  }

  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid VAT figures." }, { status: 400 });
  }
  const data = parsed.data;

  const obligation = await prisma.vATObligation.findFirst({
    where: { periodKey: data.periodKey, userId: session.user.id },
  });
  if (!obligation) return NextResponse.json({ error: "VAT obligation not found." }, { status: 404 });
  if (obligation.status === "SUBMITTED") {
    return NextResponse.json({ error: "This VAT return has already been submitted for this period." }, { status: 409 });
  }

  const box3 = data.box1 + data.box2;
  const box5 = box3 - data.box4;

  const hmrcLive = process.env.NEXT_PUBLIC_HMRC_LIVE === "true";
  let reference = "TC-VAT-" + Math.random().toString(36).slice(2, 10).toUpperCase();

  if (hmrcLive) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { vatNumber: true } });
    if (!user?.vatNumber) {
      return NextResponse.json({ error: "Add your VAT registration number in Settings before submitting to HMRC." }, { status: 400 });
    }

    let result: Awaited<ReturnType<typeof submitVatReturnToHmrc>>;
    try {
      result = await submitVatReturnToHmrc(session.user.id, request, user.vatNumber, {
        periodKey: data.periodKey,
        vatDueSales: data.box1,
        vatDueAcquisitions: data.box2,
        totalVatDue: box3,
        vatReclaimedCurrPeriod: data.box4,
        netVatDue: Math.abs(box5),
        totalValueSalesExVAT: Math.round(data.box6),
        totalValuePurchasesExVAT: Math.round(data.box7),
        totalValueGoodsSuppliedExVAT: Math.round(data.box8),
        totalAcquisitionsExVAT: Math.round(data.box9),
      });
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't reach HMRC. Please try again." }, { status: 502 });
    }

    if (!result.ok) {
      await logAudit({
        userId: session.user.id,
        action: "VAT_RETURN_REJECTED_BY_HMRC",
        endpoint: "/api/vat/returns",
        responseCode: 502,
        ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      });
      return NextResponse.json(
        { error: result.errors?.[0]?.message ?? "HMRC rejected the submission.", hmrcErrors: result.errors },
        { status: 502 }
      );
    }

    reference = result.formBundleNumber ?? reference;
  }

  const [vatReturn] = await prisma.$transaction([
    prisma.vATReturn.create({
      data: {
        userId: session.user.id,
        vatObligationId: obligation.id,
        box1: data.box1,
        box2: data.box2,
        box3,
        box4: data.box4,
        box5,
        box6: data.box6,
        box7: data.box7,
        box8: data.box8,
        box9: data.box9,
        status: "SUBMITTED",
        isDraft: false,
        hmrcReference: reference,
        submittedAt: new Date(),
      },
    }),
    prisma.vATObligation.update({ where: { id: obligation.id }, data: { status: "SUBMITTED" } }),
  ]);

  await logAudit({
    userId: session.user.id,
    action: hmrcLive ? "VAT_RETURN_SUBMITTED_TO_HMRC" : "VAT_RETURN_SUBMITTED",
    endpoint: "/api/vat/returns",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  if (session.user.email) {
    await sendEmail({
      to: session.user.email,
      subject: hmrcLive ? "Your VAT return has been submitted to HMRC" : "Your VAT return has been saved",
      html: renderEmailLayout({
        previewText: `VAT return for ${formatDate(obligation.periodFrom)} – ${formatDate(obligation.periodTo)}, reference ${reference}.`,
        heading: hmrcLive ? "VAT return submitted" : "VAT return saved",
        bodyHtml: `<p>Your VAT return for <strong>${formatDate(obligation.periodFrom)} – ${formatDate(obligation.periodTo)}</strong> has been ${hmrcLive ? "submitted to HMRC" : "recorded"}.</p><p>Reference: <strong>${reference}</strong><br>Amount ${box5 >= 0 ? "owed to HMRC" : "reclaimable"}: <strong>£${Math.abs(box5).toFixed(2)}</strong></p>`,
        ctaLabel: "View your VAT returns",
        ctaUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk"}/dashboard/vat`,
      }),
      text: `Your VAT return for ${formatDate(obligation.periodFrom)} - ${formatDate(obligation.periodTo)} has been ${hmrcLive ? "submitted to HMRC" : "recorded"}. Reference: ${reference}.`,
    });
  }

  return NextResponse.json({ vatReturn, reference, hmrcLive });
}
