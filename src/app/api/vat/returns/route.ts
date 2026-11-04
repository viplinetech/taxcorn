import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { hasActiveSubscriptionFor } from "@/lib/subscription";

// Real persistence and audit trail now, real HMRC MTD VAT submission once OAuth
// credentials exist - same pattern as CT600. The generated reference is an
// internal TaxCorn tracking number, not an HMRC one.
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

  const box3 = data.box1 + data.box2;
  const box5 = box3 - data.box4;
  const reference = "TC-VAT-" + Math.random().toString(36).slice(2, 10).toUpperCase();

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
    action: "VAT_RETURN_SUBMITTED",
    endpoint: "/api/vat/returns",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ vatReturn, reference });
}
