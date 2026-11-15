import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { computeCorporationTax } from "@/lib/corporation-tax-calc";
import { submitCT600ToHmrc } from "@/lib/ct600/govtalk-client";
import type { CT600Data } from "@/lib/ct600/types";
import { validateIxbrl } from "@/lib/ct600/ixbrl-validate";
import { sendEmail, renderEmailLayout } from "@/lib/email";
import { formatCurrency } from "@/lib/format";

// Finds one unused, actually-paid CT600Payment for this user and atomically marks it
// used, linking it to this filing. The usedAt: null in the update's where clause means
// two concurrent submissions can't both claim the same payment - whichever loses the
// race gets 0 rows updated and the PAYMENT_REQUIRED error below.
async function consumeCT600Payment(userId: string, filingId: string): Promise<boolean> {
  const payment = await prisma.cT600Payment.findFirst({
    where: { userId, usedAt: null, stripePaymentIntentId: { not: null } },
    orderBy: { createdAt: "asc" },
  });
  if (!payment) return false;

  const { count } = await prisma.cT600Payment.updateMany({
    where: { id: payment.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (count === 0) return false;

  await prisma.cT600Filing.update({ where: { id: filingId }, data: { stripePaymentId: payment.stripePaymentIntentId } });
  return true;
}

const directorSchema = z.object({
  name: z.string().min(1),
  niNumber: z.string().optional(),
});

const submitSchema = z.object({
  filingScope: z.enum(["HMRC_ONLY", "HMRC_AND_COMPANIES_HOUSE", "COMPANIES_HOUSE_ONLY"]),
  companyName: z.string().min(1).max(200),
  companyNumber: z.string().max(20).optional(),
  utr: z.string().max(20).optional(),
  accountingPeriodFrom: z.string(),
  accountingPeriodTo: z.string(),
  isFirstReturn: z.boolean(),
  accountsType: z.enum(["MICRO_ENTITY", "SMALL_COMPANY"]),

  turnover: z.number().default(0),
  tradingProfit: z.number().default(0),
  lossesBroughtForward: z.number().default(0),
  capitalAllowances: z.number().default(0),
  aiaAmount: z.number().default(0),
  wdaMainPool: z.number().default(0),
  wdaSpecialRate: z.number().default(0),
  fyaAmount: z.number().default(0),
  sbaAmount: z.number().default(0),

  bankInterest: z.number().default(0),
  annualPayments: z.number().default(0),
  propertyIncome: z.number().default(0),
  nonExemptDividends: z.number().default(0),
  nonTradingGainsIntangibles: z.number().default(0),
  otherIncome: z.number().default(0),

  grossChargeableGains: z.number().default(0),
  allowableLosses: z.number().default(0),

  charitableDonations: z.number().default(0),
  managementExpenses: z.number().default(0),
  rdEnhancedExpenditure: z.number().default(0),
  rdTaxCredit: z.number().default(0),
  lossCarryBack: z.number().default(0),
  groupReliefClaimed: z.number().default(0),
  exemptDividends: z.number().default(0),
  incomeTaxDeducted: z.number().default(0),

  associatedCompanies: z.number().int().min(0),
  totalAssets: z.number(),
  totalLiabilities: z.number(),
  directors: z.array(directorSchema).min(1),
  accountsFileName: z.string().optional(),
  computationsFileName: z.string().optional(),
  accountsIxbrl: z.string().optional(),
  computationsIxbrl: z.string().optional(),

  gatewayUserId: z.string().optional(),
  gatewayPassword: z.string().optional(),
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

  if (d.filingScope !== "COMPANIES_HOUSE_ONLY" && !d.utr) {
    return NextResponse.json({ error: "A UTR is required to file with HMRC." }, { status: 400 });
  }
  if (d.filingScope !== "HMRC_ONLY" && !d.companyNumber) {
    return NextResponse.json({ error: "A company number is required to file with Companies House." }, { status: 400 });
  }

  const uploadErrors = [
    ...(d.accountsIxbrl ? validateIxbrl(d.accountsIxbrl, "The accounts file", d.companyNumber).errors : []),
    ...(d.computationsIxbrl ? validateIxbrl(d.computationsIxbrl, "The tax computation file", d.utr).errors : []),
  ];
  if (uploadErrors.length) {
    return NextResponse.json({ error: uploadErrors[0], errors: uploadErrors }, { status: 400 });
  }

  const periodStart = new Date(d.accountingPeriodFrom + "T00:00:00Z");
  const periodEnd = new Date(d.accountingPeriodTo + "T00:00:00Z");
  if (Number.isNaN(periodStart.getTime()) || Number.isNaN(periodEnd.getTime()) || periodEnd <= periodStart) {
    return NextResponse.json({ error: "The accounting period end must be after its start." }, { status: 400 });
  }
  if (periodStart < new Date("2023-04-01T00:00:00Z")) {
    return NextResponse.json(
      { error: "TaxCorn supports accounting periods starting on or after 1 April 2023 (the current 19%/25% rates)." },
      { status: 400 }
    );
  }
  const maxEnd = new Date(periodStart);
  maxEnd.setUTCFullYear(maxEnd.getUTCFullYear() + 1);
  if (periodEnd >= maxEnd) {
    return NextResponse.json(
      { error: "A CT600 return covers at most 12 months. A longer period must be filed as two returns." },
      { status: 400 }
    );
  }

  const netTradingProfit = Math.max(0, d.tradingProfit - d.lossesBroughtForward - d.capitalAllowances);
  const chargeableGains = Math.max(0, d.grossChargeableGains - d.allowableLosses);
  const totalOtherIncome = d.bankInterest + d.annualPayments + d.propertyIncome + d.nonExemptDividends + d.nonTradingGainsIntangibles + d.otherIncome;
  const profitsBeforeDonations = netTradingProfit + totalOtherIncome + chargeableGains;
  const totalDeductions = d.charitableDonations + d.managementExpenses + d.groupReliefClaimed + d.lossCarryBack;
  const profitsChargeable = Math.max(0, profitsBeforeDonations - totalDeductions);

  const { taxAtMainRate, marginalRelief, taxDue } = computeCorporationTax(profitsChargeable, d.associatedCompanies, d.exemptDividends);

  const ctPayable = Math.max(0, taxDue - d.incomeTaxDeducted - d.rdTaxCredit);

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
      turnover: d.turnover,
      tradingProfit: d.tradingProfit,
      lossesBroughtForward: d.lossesBroughtForward,
      capitalAllowances: d.capitalAllowances,
      aiaAmount: d.aiaAmount,
      wdaMainPool: d.wdaMainPool,
      wdaSpecialRate: d.wdaSpecialRate,
      fyaAmount: d.fyaAmount,
      sbaAmount: d.sbaAmount,
      netTradingProfit,
      bankInterest: d.bankInterest,
      annualPayments: d.annualPayments,
      propertyIncome: d.propertyIncome,
      nonExemptDividends: d.nonExemptDividends,
      nonTradingGainsIntangibles: d.nonTradingGainsIntangibles,
      otherIncome: d.otherIncome,
      grossChargeableGains: d.grossChargeableGains,
      allowableLosses: d.allowableLosses,
      chargeableGains,
      charitableDonations: d.charitableDonations,
      managementExpenses: d.managementExpenses,
      rdEnhancedExpenditure: d.rdEnhancedExpenditure,
      rdTaxCredit: d.rdTaxCredit,
      lossCarryBack: d.lossCarryBack,
      groupReliefClaimed: d.groupReliefClaimed,
      exemptDividends: d.exemptDividends,
      profitsBeforeDonations,
      profitsChargeable,
      associatedCompanies: d.associatedCompanies,
      taxAtMainRate,
      marginalRelief,
      taxDue,
      incomeTaxDeducted: d.incomeTaxDeducted,
      ctPayable,
      totalAssets: d.totalAssets,
      totalLiabilities: d.totalLiabilities,
      directors: d.directors,
      accountsFileName: d.accountsFileName || null,
      computationsFileName: d.computationsFileName || null,
      status: "DRAFT",
    },
  });

  const hmrcLive = process.env.HMRC_CT_LIVE === "true";
  const includesHmrc = d.filingScope !== "COMPANIES_HOUSE_ONLY";

  let submission: { ok: boolean; errors?: { code: string; message: string }[] } | null = null;

  if (hmrcLive && includesHmrc && d.gatewayUserId && d.gatewayPassword && d.utr) {
    if (d.groupReliefClaimed > 0 || d.rdEnhancedExpenditure > 0 || d.rdTaxCredit > 0) {
      submission = {
        ok: false,
        errors: [
          {
            code: "UNSUPPORTED",
            message:
              "Group relief and R&D claims need the CT600C / CT600L supplementary pages, which can't be filed through TaxCorn yet. Remove those claims or file this return another way.",
          },
        ],
      };
    } else if (!d.accountsIxbrl || !d.computationsIxbrl) {
      submission = {
        ok: false,
        errors: [
          {
            code: "IXBRL_REQUIRED",
            message:
              "HMRC requires your accounts and tax computation as iXBRL files. Upload both on the Accounts step; your accountant or accounts software can export them.",
          },
        ],
      };
    } else if (!(await consumeCT600Payment(session.user.id, filing.id))) {
      submission = {
        ok: false,
        errors: [
          {
            code: "PAYMENT_REQUIRED",
            message: "Payment is required before this return can be submitted to HMRC. Please complete payment and try again.",
          },
        ],
      };
    } else {
      const ct600Data: CT600Data = {
        ...d,
        companyNumber: d.companyNumber ?? "",
        utr: d.utr,
        netTradingProfit,
        chargeableGains,
        profitsBeforeDonations,
        profitsChargeable,
        taxAtMainRate,
        marginalRelief,
        taxChargeable: taxDue,
        ctPayable,
        declarantName: d.directors[0].name,
        declarantStatus: "Director",
        contactEmail: session.user.email ?? "",
      };

      try {
        const ack = await submitCT600ToHmrc(ct600Data, {
          gatewayUserId: d.gatewayUserId,
          gatewayPassword: d.gatewayPassword,
        });
        submission = { ok: ack.ok, errors: ack.errors?.map((e) => ({ code: e.code, message: e.message })) };

        await prisma.cT600Filing.update({
          where: { id: filing.id },
          data: ack.ok
            ? {
                status: "PROCESSING",
                hmrcCorrelationId: ack.correlationId,
                hmrcPollUrl: ack.pollUrl,
                submittedAt: new Date(),
              }
            : { status: "REJECTED", hmrcErrors: submission.errors },
        });
      } catch (err) {
        submission = {
          ok: false,
          errors: [{ code: "NETWORK", message: err instanceof Error ? err.message : "Failed to connect to HMRC." }],
        };
      }
    }
  }

  await logAudit({
    userId: session.user.id,
    action: submission?.ok ? "CT600_FILING_SENT_TO_HMRC" : "CT600_FILING_SAVED",
    endpoint: "/api/ct600/filings",
    responseCode: 200,
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  });

  if (submission?.ok && session.user.email) {
    await sendEmail({
      to: session.user.email,
      subject: "Your CT600 has been submitted to HMRC",
      html: renderEmailLayout({
        previewText: `CT600 for ${d.companyName}, Corporation Tax payable ${formatCurrency(ctPayable)}.`,
        heading: "CT600 submitted",
        bodyHtml: `<p>The Corporation Tax return for <strong>${d.companyName}</strong> has been submitted to HMRC.</p><p>Corporation Tax payable: <strong>${formatCurrency(ctPayable)}</strong><br>Accounting period: <strong>${d.accountingPeriodFrom} – ${d.accountingPeriodTo}</strong></p>`,
        ctaLabel: "View your Corporation Tax filings",
        ctaUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://taxcorn.co.uk"}/dashboard/corporation-tax`,
      }),
      text: `The Corporation Tax return for ${d.companyName} has been submitted to HMRC. Corporation Tax payable: ${formatCurrency(ctPayable)}.`,
    });
  }

  return NextResponse.json({
    filingId: filing.id,
    reference: null,
    taxDue,
    taxAtMainRate,
    marginalRelief,
    profitsChargeable,
    ctPayable,
    hmrcSubmission: submission,
  });
}
