import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { hasActiveSubscriptionFor } from "@/lib/subscription";

// Real persistence and audit trail now, real HMRC MTD Income Tax submission once
// OAuth credentials exist - same pattern as VAT and CT600.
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

  const totalIncome = data.turnover + data.otherIncome;
  const totalExpenses = Object.values(data.expenses).reduce((sum, v) => sum + v, 0);
  const netProfit = totalIncome - totalExpenses;
  const reference = "TC-IT-" + Math.random().toString(36).slice(2, 10).toUpperCase();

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
    action: "INCOME_TAX_QUARTER_SUBMITTED",
    endpoint: "/api/income-tax/submissions",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ submission, reference });
}
