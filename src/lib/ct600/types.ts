export interface CT600Data {
  companyName: string;
  companyNumber: string;
  utr: string;

  accountingPeriodFrom: string; // ISO date
  accountingPeriodTo: string;

  isFirstReturn: boolean;
  accountsType: "MICRO_ENTITY" | "SMALL_COMPANY";

  turnover: number; // Box 145

  tradingProfit: number; // before capital allowances and losses
  lossesBroughtForward: number; // Box 160
  capitalAllowances: number;
  netTradingProfit: number; // Box 165

  aiaAmount: number; // Box 690
  wdaMainPool: number; // Box 710
  wdaSpecialRate: number; // Box 700
  fyaAmount: number; // reported under Others, Box 730
  sbaAmount: number; // Box 711

  bankInterest: number; // Box 170
  annualPayments: number; // Box 175
  propertyIncome: number; // Box 190
  nonExemptDividends: number; // Box 180
  nonTradingGainsIntangibles: number; // Box 195
  otherIncome: number; // Box 205

  grossChargeableGains: number; // Box 210
  allowableLosses: number; // Box 215
  chargeableGains: number; // Box 220

  charitableDonations: number; // Box 305
  managementExpenses: number; // Box 245
  rdEnhancedExpenditure: number; // Box 660
  rdTaxCredit: number; // Box 530
  lossCarryBack: number; // Box 275 with Box 280 ticked
  groupReliefClaimed: number; // Box 310

  profitsBeforeDonations: number; // Box 300
  profitsChargeable: number; // Box 315
  taxAtMainRate: number; // Box 430
  marginalRelief: number; // Box 435
  taxChargeable: number; // Box 440
  incomeTaxDeducted: number; // Box 515
  ctPayable: number;

  associatedCompanies: number; // Box 326
  exemptDividends: number; // Box 620 (franked investment income)

  directors: { name: string; niNumber?: string }[];

  totalAssets: number;
  totalLiabilities: number;

  accountsFileName?: string;
  // Accountant-prepared iXBRL documents. When present they are attached to the HMRC
  // submission instead of the generated placeholders.
  accountsIxbrl?: string;
  computationsIxbrl?: string;

  declarantName: string; // Box 975
  declarantStatus: string; // Box 985
  contactEmail: string;
  contactPhone?: string;
}

export interface CT600SubmissionResult {
  success: boolean;
  correlationId?: string;
  hmrcReference?: string;
  errors?: { code: string; message: string }[];
  rawResponse?: string;
}

export interface GovTalkCredentials {
  gatewayUserId: string;
  gatewayPassword: string;
}
