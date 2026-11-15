import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { hasActiveSubscriptionFor } from "@/lib/subscription";
import { submitQuarterlyUpdateToHmrc } from "@/lib/hmrc/itsa-client";
import { sendEmail, renderEmailLayout } from "@/lib/email";
import { formatCurrency } from "@/lib/format";

// Real HMRC MTD Income Tax quarterly update when NEXT_PUBLIC_HMRC_LIVE is on and the
// user has connected HMRC, set their NINO, and selected a business (see
// /api/hmrc/itsa-businesses). Until then this just records the update locally with an
// internal TC-IT-xxxx reference.
const submitSchema = z.object({
  taxYear: z.string().min(1),
  quarter: z.number().int().min(1).max(4),
  turnover: z.number(),
  otherIncome: z.number(),
  expenses: z.record(z.string(), z.number()),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!(await hasActiveSubscriptionFor(session.user.id, "incomeTax"))) {
    return NextResponse.json({ error: "An active Income Tax or Bundle subscription is required to submit.", code: "SUBSCRIPTION_REQUIRED" }, { status: 402 });
  }

  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid figures." }, { status: 400 });
  }
  const data = parsed.data;

  const obligation = await prisma.incomeTaxObligation.findFirst({
    where: { taxYear: data.taxYear, quarter: data.quarter, userId: session.user.id },
  });
  if (!obligation) return NextResponse.json({ error: "Quarterly obligation not found." }, { status: 404 });
  if (obligation.status === "SUBMITTED") {
    return NextResponse.json({ error: "This quarterly update has already been submitted for this period." }, { status: 409 });
  }

  const totalIncome = data.turnover + data.otherIncome;
  const totalExpenses = Object.values(data.expenses).reduce((sum, v) => sum + v, 0);
  const netProfit = totalIncome - totalExpenses;

  const hmrcLive = process.env.NEXT_PUBLIC_HMRC_LIVE === "true";
  let reference = "TC-IT-" + Math.random().toString(36).slice(2, 10).toUpperCase();

  if (hmrcLive) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { nino: true, itsaBusinessId: true } });
    if (!user?.nino || !user?.itsaBusinessId) {
      return NextResponse.json(
        { error: "Add your National Insurance number and select a business in Settings before submitting to HMRC." },
        { status: 400 }
      );
    }

    let result: Awaited<ReturnType<typeof submitQuarterlyUpdateToHmrc>>;
    try {
      result = await submitQuarterlyUpdateToHmrc(session.user.id, request, user.nino, user.itsaBusinessId, {
        periodFrom: obligation.periodFrom.toISOString().slice(0, 10),
        periodTo: obligation.periodTo.toISOString().slice(0, 10),
        turnover: data.turnover,
        otherIncome: data.otherIncome,
        expenses: data.expenses,
      });
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : "Couldn't reach HMRC. Please try again." }, { status: 502 });
    }

    if (!result.ok) {
      await logAudit({
        userId: session.user.id,
        action: "INCOME_TAX_QUARTER_REJECTED_BY_HMRC",
        endpoint: "/api/income-tax/submissions",
        responseCode: 502,
        ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
      });
      return NextResponse.json(
        { error: result.errors?.[0]?.message ?? "HMRC rejected the update.", hmrcErrors: result.errors },
        { status: 502 }
      );
    }
    // HMRC's quarterly update response carries no reference number to show the user -
    // the internal TC-IT-xxxx one still identifies this submission in TaxCorn's own UI.
  }

  const [submission] = await prisma.$transaction([
    prisma.incomeTaxSubmission.create({
      data: {
        userId: session.user.id,
        taxYear: data.taxYear,
        quarter: data.quarter,
        income: { turnover: data.turnover, otherIncome: data.otherIncome },
        expenses: data.expenses,
        totalIncome,
        totalExpenses,
        netProfit,
        status: "SUBMITTED",
        hmrcReference: reference,
        submittedAt: new Date(),
      },
    }),
    prisma.incomeTaxObligation.update({ where: { id: obligation.id }, data: { status: "SUBMITTED" } }),
  ]);

  await logAudit({
    userId: session.user.id,
    action: hmrcLive ? "INCOME_TAX_QUARTER_SUBMITTED_TO_HMRC" : "INCOME_TAX_QUARTER_SUBMITTED",
    endpoint: "/api/income-tax/submissions",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  if (session.user.email) {
    await sendEmail({
      to: session.user.email,
      subject: hmrcLive ? "Your quarterly update has been submitted to HMRC" : "Your quarterly update has been saved",
      html: renderEmailLayout({
        previewText: `Q${data.quarter} ${data.taxYear} quarterly update, reference ${reference}.`,
        heading: hmrcLive ? "Quarterly update submitted" : "Quarterly update saved",
        bodyHtml: `<p>Your quarterly update for <strong>Q${data.quarter} ${data.taxYear}</strong> has been ${hmrcLive ? "submitted to HMRC" : "recorded"}.</p><p>Reference: <strong>${reference}</strong><br>Net profit: <strong>${formatCurrency(netProfit)}</strong></p>`,
        ctaLabel: "View your Income Tax updates",
        ctaUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk"}/dashboard/income-tax`,
      }),
      text: `Your quarterly update for Q${data.quarter} ${data.taxYear} has been ${hmrcLive ? "submitted to HMRC" : "recorded"}. Reference: ${reference}.`,
    });
  }

  return NextResponse.json({ submission, reference, hmrcLive });
}
