import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { computeCorporationTax } from "@/lib/corporation-tax-calc";

// Real persistence and audit trail now, real HMRC CT600 submission (a separate
// legacy Government Gateway XML API, not OAuth/MTD) once credentials exist - same
// pattern as VAT, Income Tax and Self Assessment elsewhere in this app.
const submitSchema = z.object({
  filingScope: z.enum(["HMRC_ONLY", "HMRC_AND_COMPANIES_HOUSE", "COMPANIES_HOUSE_ONLY"]),
  companyName: z.string().min(1).max(200),
  companyNumber: z.string().max(20).optional(),
  utr: z.string().max(20).optional(),
  accountingPeriodFrom: z.string(),
  accountingPeriodTo: z.string(),
  isFirstReturn: z.boolean(),
  accountsType: z.enum(["MICRO_ENTITY", "SMALL_COMPANY"]),
  tradingProfit: z.number(),
  lossesBroughtForward: z.number(),
  capitalAllowances: z.number(),
  propertyIncome: z.number(),
  chargeableGains: z.number(),
  charitableDonations: z.number(),
  associatedCompanies: z.number().int().min(0),
  totalAssets: z.number(),
  totalLiabilities: z.number(),
  accountsFileName: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid CT600 figures." }, { status: 400 });
  }
  const d = parsed.data;

  // Box 165: net trading profit after losses brought forward and capital allowances
  const netTradingProfit = Math.max(0, d.tradingProfit - d.lossesBroughtForward - d.capitalAllowances);
  // Box 235: profits before qualifying donations
  const profitsBeforeDonations = netTradingProfit + d.propertyIncome + d.chargeableGains;
  // Box 315: profits chargeable to Corporation Tax (PCTCT)
  const profitsChargeable = Math.max(0, profitsBeforeDonations - d.charitableDonations);

  const { taxAtMainRate, marginalRelief, taxDue } = computeCorporationTax(profitsChargeable, d.associatedCompanies);

  const reference = "TC-CT600-" + Math.random().toString(36).slice(2, 10).toUpperCase();

  const filing = await prisma.cT600Filing.create({
    data: {
      userId: session.user.id,
      filingScope: d.filingScope,
      companyName: d.companyName,
      companyNumber: d.companyNumber || null,
      utr: d.utr || null,
      accountingPeriodFrom: new Date(d.accountingPeriodFrom),
      accountingPeriodTo: new Date(d.accountingPeriodTo),
      isFirstReturn: d.isFirstReturn,
      accountsType: d.accountsType,
      tradingProfit: d.tradingProfit,
      lossesBroughtForward: d.lossesBroughtForward,
      capitalAllowances: d.capitalAllowances,
      netTradingProfit,
      propertyIncome: d.propertyIncome,
      chargeableGains: d.chargeableGains,
      profitsBeforeDonations,
      charitableDonations: d.charitableDonations,
      profitsChargeable,
      associatedCompanies: d.associatedCompanies,
      taxAtMainRate,
      marginalRelief,
      taxDue,
      totalAssets: d.totalAssets,
      totalLiabilities: d.totalLiabilities,
      accountsFileName: d.accountsFileName || null,
      status: "SUBMITTED",
      hmrcReference: reference,
      submittedAt: new Date(),
    },
  });

  await logAudit({
    userId: session.user.id,
    action: "CT600_FILING_SUBMITTED",
    endpoint: "/api/ct600/filings",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  return NextResponse.json({ filing, reference, taxDue, taxAtMainRate, marginalRelief, profitsChargeable });
}
