import type { CT600Data } from "./types";

// Builds the CT600 body in HMRC's CT/5 schema shape: IRenvelope > IRheader +
// CompanyTaxReturn, with the iXBRL computations and accounts attached inside
// AttachedFiles. Element names and ordering follow the published CT600 schema as
// implemented by open-source filers (cybermaggedon/ct600). It must still be validated
// against HMRC's own test service before live use.

export const CT_NAMESPACE = "http://www.govtalk.gov.uk/taxation/CT/5";
export const IRMARK_PLACEHOLDER = "@@IRMARK@@";

const MAIN_RATE = 0.25;

type Node = string | null | undefined | false;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function el(name: string, ...children: Node[]): string {
  const inner = children.filter((c): c is string => !!c).join("");
  return inner ? `<${name}>${inner}</${name}>` : "";
}

function leaf(name: string, text: string): string {
  return `<${name}>${esc(text)}</${name}>`;
}

const pounds = (n: number) => Math.floor(Math.max(0, n)).toFixed(2);
const money = (n: number) => n.toFixed(2);
const yn = (b: boolean) => (b ? "yes" : "no");

// Optional boxes are omitted when zero, as HMRC expects.
function poundsBox(name: string, n: number): string {
  return n > 0 ? leaf(name, pounds(n)) : "";
}

function financialYearOf(d: Date): number {
  return d.getUTCMonth() >= 3 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
}

export interface FinancialYearRow {
  year: number;
  profit: number;
  tax: number;
}

// Splits chargeable profit across the financial years (1 April to 31 March) that the
// accounting period touches, by days, at the 25% main rate. Relief is claimed in Box 435.
export function apportionByFinancialYear(from: string, to: string, profit: number): FinancialYearRow[] {
  const start = new Date(from + "T00:00:00Z");
  const end = new Date(to + "T00:00:00Z");
  const fy1 = financialYearOf(start);
  const fy2 = financialYearOf(end);
  const wholeProfit = Math.floor(Math.max(0, profit));

  if (fy1 === fy2) {
    return [{ year: fy1, profit: wholeProfit, tax: Math.round(wholeProfit * MAIN_RATE) }];
  }

  const day = 24 * 60 * 60 * 1000;
  const fy1End = new Date(Date.UTC(fy1 + 1, 2, 31));
  const daysFirst = Math.round((fy1End.getTime() - start.getTime()) / day) + 1;
  const daysTotal = Math.round((end.getTime() - start.getTime()) / day) + 1;
  const p1 = Math.round((wholeProfit * daysFirst) / daysTotal);
  const p2 = wholeProfit - p1;
  return [
    { year: fy1, profit: p1, tax: Math.round(p1 * MAIN_RATE) },
    { year: fy2, profit: p2, tax: Math.round(p2 * MAIN_RATE) },
  ];
}

export function buildIRenvelope(data: CT600Data, computationsIxbrl: string, accountsIxbrl: string): string {
  const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");

  const rows = apportionByFinancialYear(data.accountingPeriodFrom, data.accountingPeriodTo, data.profitsChargeable);
  const box430 = rows.reduce((sum, r) => sum + r.tax, 0);
  const box435 = Math.min(data.marginalRelief, box430);
  const box440 = box430 - box435;
  const box475 = box440;
  const box510 = box475;
  const box525 = Math.max(0, box510 - data.incomeTaxDeducted);
  const box600 = Math.max(0, box525 - data.rdTaxCredit);

  // Box 155 is trading profit after capital allowances; Box 165 is after losses b/f.
  const box155 = Math.max(0, data.tradingProfit - data.capitalAllowances);
  const box160 = Math.min(data.lossesBroughtForward, box155);
  const box165 = box155 - box160;

  const [contactFore, ...rest] = data.declarantName.trim().split(/\s+/);
  const contactSur = rest.join(" ") || contactFore;

  const smallOrMarginal = data.marginalRelief > 0;
  const hasRd = data.rdEnhancedExpenditure > 0 || data.rdTaxCredit > 0;

  const header = el(
    "IRheader",
    el("Keys", `<Key Type="UTR">${esc(data.utr)}</Key>`),
    leaf("PeriodEnd", data.accountingPeriodTo),
    el(
      "Principal",
      el(
        "Contact",
        el("Name", rest.length ? leaf("Fore", contactFore) : "", leaf("Sur", contactSur)),
        leaf("Email", data.contactEmail),
        data.contactPhone ? el("Telephone", leaf("Number", data.contactPhone)) : ""
      )
    ),
    IRMARK_PLACEHOLDER,
    leaf("Sender", "Company")
  );

  const companyInformation = el(
    "CompanyInformation",
    leaf("CompanyName", data.companyName),
    leaf("RegistrationNumber", data.companyNumber),
    leaf("Reference", data.utr),
    leaf("CompanyType", "00"),
    el("PeriodCovered", leaf("From", data.accountingPeriodFrom), leaf("To", data.accountingPeriodTo))
  );

  const returnInfoSummary = el(
    "ReturnInfoSummary",
    leaf("EarlierPeriod", yn(false)),
    leaf("MultipleReturns", yn(false)),
    leaf("ProvisionalFigures", yn(false)),
    leaf("PartOfNonSmallGroup", yn(false)),
    leaf("RegisteredAvoidanceScheme", yn(false)),
    el("TransferPricing", leaf("Adjustment", yn(false))),
    el("Accounts", leaf("ThisPeriodAccounts", yn(true))),
    el("Computations", leaf("ThisPeriodComputations", yn(true))),
    hasRd ? el("SupplementaryPages", leaf("CT600L", yn(true))) : ""
  );

  const turnover = el("Turnover", leaf("Total", pounds(data.turnover)));

  const gainsPresent = data.grossChargeableGains > 0 || data.allowableLosses > 0;

  const income = el(
    "Income",
    el(
      "Trading",
      leaf("Profits", pounds(box155)),
      poundsBox("LossesBroughtForward", box160),
      leaf("NetProfits", pounds(box165))
    ),
    poundsBox("NonTradingLoanProfitsAndGains", data.bankInterest),
    poundsBox("NonLoanAnnuitiesAnnualPaymentsDiscounts", data.annualPayments),
    poundsBox("NonUKdividends", data.nonExemptDividends),
    poundsBox("PropertyBusinessIncome", data.propertyIncome),
    poundsBox("NonTradingGainsIntangibles", data.nonTradingGainsIntangibles),
    poundsBox("OtherIncome", data.otherIncome)
  );

  const chargeableGains = gainsPresent
    ? el(
        "ChargeableGains",
        leaf("GrossGains", pounds(data.grossChargeableGains)),
        poundsBox("AllowableLosses", data.allowableLosses),
        leaf("NetChargeableGains", pounds(data.chargeableGains))
      )
    : "";

  const deductionsTotal = data.managementExpenses + data.lossCarryBack;
  const deductions =
    deductionsTotal > 0
      ? el(
          "DeductionsAndReliefs",
          poundsBox("ManagementExpenses", data.managementExpenses),
          poundsBox("TradingLosses", data.lossCarryBack),
          data.lossCarryBack > 0 ? leaf("TradingLossesCarriedBack", yn(true)) : "",
          leaf("Total", pounds(deductionsTotal))
        )
      : "";

  const chargesAndReliefs = el(
    "ChargesAndReliefs",
    leaf("ProfitsBeforeDonationsAndGroupRelief", pounds(data.profitsBeforeDonations - deductionsTotal)),
    poundsBox("QualifyingDonations", data.charitableDonations),
    poundsBox("GroupRelief", data.groupReliefClaimed)
  );

  const yearRows = rows.map((r, i) =>
    el(
      i === 0 ? "FinancialYearOne" : "FinancialYearTwo",
      leaf("Year", String(r.year)),
      el("Details", leaf("Profit", pounds(r.profit)), leaf("TaxRate", money(MAIN_RATE * 100)), leaf("Tax", money(r.tax)))
    )
  );

  const corporationTaxChargeable = el(
    "CorporationTaxChargeable",
    el("AssociatedCompanies", leaf("ThisPeriod", String(data.associatedCompanies))),
    smallOrMarginal ? leaf("StartingOrSmallCompaniesRate", yn(true)) : "",
    ...yearRows
  );

  const companyTaxCalculation = el(
    "CompanyTaxCalculation",
    income,
    chargeableGains,
    leaf("ProfitsBeforeOtherDeductions", pounds(data.profitsBeforeDonations)),
    deductions,
    chargesAndReliefs,
    leaf("ChargeableProfits", pounds(data.profitsChargeable)),
    corporationTaxChargeable,
    leaf("CorporationTax", money(box430)),
    box435 > 0 ? leaf("MarginalReliefForRingFenceTrades", money(box435)) : "",
    leaf("NetCorporationTaxChargeable", money(box440))
  );

  const taxOutstanding = el(
    "CalculationOfTaxOutstandingOrOverpaid",
    leaf("NetCorporationTaxLiability", money(box475)),
    leaf("TaxChargeable", money(box510)),
    data.incomeTaxDeducted > 0 ? el("IncomeTax", leaf("DeductedIncomeTax", money(data.incomeTaxDeducted))) : "",
    leaf("TaxPayable", money(box525))
  );

  const taxReconciliation = el(
    "TaxReconciliation",
    data.rdTaxCredit > 0 ? leaf("ResearchAndDevelopmentCredit", money(data.rdTaxCredit)) : "",
    el("TaxOutstandingOrOverpaid", leaf("TaxOutstanding", money(box600)))
  );

  const indicators = data.exemptDividends > 0 ? el("IndicatorsAndInformation", leaf("FrankedInvestmentIncome", pounds(data.exemptDividends))) : "";

  const enhancedExpenditure =
    data.rdEnhancedExpenditure > 0
      ? el("EnhancedExpenditure", leaf("SMEclaim", "yes"), leaf("RandDEnhancedExpenditure", pounds(data.rdEnhancedExpenditure)))
      : "";

  const allowances =
    data.capitalAllowances > 0
      ? el(
          "AllowancesAndCharges",
          poundsBox("AIACapitalAllowancesInc", data.aiaAmount),
          data.wdaSpecialRate > 0 ? el("MachineryAndPlantSpecialRatePool", leaf("CapitalAllowances", pounds(data.wdaSpecialRate))) : "",
          data.wdaMainPool > 0 ? el("MachineryAndPlantMainPool", leaf("CapitalAllowances", pounds(data.wdaMainPool))) : "",
          poundsBox("StructuresAndBuildingsCapitalAllowances", data.sbaAmount),
          data.fyaAmount > 0 ? el("Others", leaf("CapitalAllowances", pounds(data.fyaAmount))) : ""
        )
      : "";

  const declaration = el(
    "Declaration",
    leaf("AcceptDeclaration", "yes"),
    leaf("Name", data.declarantName),
    leaf("Status", data.declarantStatus)
  );

  const attachedFiles = el(
    "AttachedFiles",
    el(
      "XBRLsubmission",
      el("Computation", el("Instance", leaf("EncodedInlineXBRLDocument", b64(computationsIxbrl)))),
      el("Accounts", el("Instance", leaf("EncodedInlineXBRLDocument", b64(accountsIxbrl))))
    )
  );

  const returnBody = `<CompanyTaxReturn ReturnType="new">${[
    companyInformation,
    returnInfoSummary,
    turnover,
    companyTaxCalculation,
    taxOutstanding,
    taxReconciliation,
    indicators,
    enhancedExpenditure,
    allowances,
    declaration,
    attachedFiles,
  ]
    .filter(Boolean)
    .join("")}</CompanyTaxReturn>`;

  return `<IRenvelope xmlns="${CT_NAMESPACE}">${header}${returnBody}</IRenvelope>`;
}
