import type { CT600Data } from "./types";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function isoDate(d: string): string {
  return d.slice(0, 10);
}

function ixMoney(value: number, contextRef: string, name: string, decimals = 0): string {
  if (value === 0) return "";
  return `<ix:nonFraction name="${name}" contextRef="${contextRef}" unitRef="GBP" decimals="${decimals}" format="ixt:numdotdecimal">${Math.round(value).toLocaleString("en-GB")}</ix:nonFraction>`;
}

function ixText(value: string, contextRef: string, name: string): string {
  if (!value) return "";
  return `<ix:nonNumeric name="${name}" contextRef="${contextRef}">${esc(value)}</ix:nonNumeric>`;
}

function ixDate(value: string, contextRef: string, name: string): string {
  return `<ix:nonNumeric name="${name}" contextRef="${contextRef}" format="ixt:datedaymonthyear">${isoDate(value)}</ix:nonNumeric>`;
}

export function generateTaxComputationIxbrl(data: CT600Data): string {
  const periodStart = isoDate(data.accountingPeriodFrom);
  const periodEnd = isoDate(data.accountingPeriodTo);
  const now = new Date().toISOString().slice(0, 10);

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
      xmlns:xbrli="http://www.xbrl.org/2003/instance"
      xmlns:link="http://www.xbrl.org/2003/linkbase"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:ct-comp="http://www.hmrc.gov.uk/schemas/ct/comp/2024-01-01"
      xmlns:uk-gaap="http://www.xbrl.org/uk/gaap/core/2024-01-01"
      xmlns:uk-bus="http://www.xbrl.org/uk/reports/bus/2024-01-01"
      xml:lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Corporation Tax Computation - ${esc(data.companyName)}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 10pt; margin: 2cm; }
    h1 { font-size: 14pt; }
    h2 { font-size: 12pt; margin-top: 1.5em; border-bottom: 1px solid #333; }
    table { width: 100%; border-collapse: collapse; margin: 0.5em 0; }
    td { padding: 4px 8px; }
    td.label { width: 70%; }
    td.amount { text-align: right; width: 30%; font-family: monospace; }
    .total td { font-weight: bold; border-top: 2px solid #333; }
    .subtotal td { border-top: 1px solid #999; }
  </style>
</head>
<body>
<ix:header>
  <ix:hidden>
    <ix:references>
      <link:schemaRef xlink:type="simple"
        xlink:href="http://www.hmrc.gov.uk/schemas/ct/comp/2024-01-01/ct-comp-2024-01-01.xsd" />
    </ix:references>
  </ix:hidden>
  <ix:resources>
    <xbrli:context id="current">
      <xbrli:entity><xbrli:identifier scheme="http://www.hmrc.gov.uk">${esc(data.utr)}</xbrli:identifier></xbrli:entity>
      <xbrli:period><xbrli:startDate>${periodStart}</xbrli:startDate><xbrli:endDate>${periodEnd}</xbrli:endDate></xbrli:period>
    </xbrli:context>
    <xbrli:context id="instant-end">
      <xbrli:entity><xbrli:identifier scheme="http://www.hmrc.gov.uk">${esc(data.utr)}</xbrli:identifier></xbrli:entity>
      <xbrli:period><xbrli:instant>${periodEnd}</xbrli:instant></xbrli:period>
    </xbrli:context>
    <xbrli:unit id="GBP"><xbrli:measure>iso4217:GBP</xbrli:measure></xbrli:unit>
  </ix:resources>
</ix:header>

<h1>Corporation Tax Computation</h1>
<p><strong>Company:</strong> ${ixText(data.companyName, "current", "uk-bus:EntityCurrentLegalOrRegisteredName")}</p>
<p><strong>Registration number:</strong> ${ixText(data.companyNumber, "current", "uk-bus:UKCompaniesHouseRegisteredNumber")}</p>
<p><strong>UTR:</strong> ${ixText(data.utr, "current", "ct-comp:UTR")}</p>
<p><strong>Period:</strong> ${ixDate(data.accountingPeriodFrom, "current", "ct-comp:StartOfPeriodCoveredByReturn")} to ${ixDate(data.accountingPeriodTo, "current", "ct-comp:EndOfPeriodCoveredByReturn")}</p>
<p><strong>Date produced:</strong> ${now}</p>

<h2>Trading Profit</h2>
<table>
  <tr><td class="label">Turnover (Box 145)</td><td class="amount">${ixMoney(data.turnover, "current", "ct-comp:Turnover")}</td></tr>
  <tr><td class="label">Trading profit (Box 155)</td><td class="amount">${ixMoney(data.tradingProfit, "current", "ct-comp:TradingProfitsOfThisPeriod")}</td></tr>
  <tr><td class="label">Trading losses brought forward (Box 160)</td><td class="amount">(${ixMoney(data.lossesBroughtForward, "current", "ct-comp:TradingLossesBroughtForwardUsedAgainstTradingProfits")})</td></tr>
  <tr><td class="label">Capital allowances</td><td class="amount">(${ixMoney(data.capitalAllowances, "current", "ct-comp:CapitalAllowances")})</td></tr>
  <tr class="subtotal"><td class="label">Net trading profits (Box 165)</td><td class="amount">${ixMoney(data.netTradingProfit, "current", "ct-comp:NetTradingProfits")}</td></tr>
</table>

${data.capitalAllowances > 0 ? `
<h2>Capital Allowances</h2>
<table>
  ${data.aiaAmount > 0 ? `<tr><td class="label">Annual Investment Allowance (AIA)</td><td class="amount">${ixMoney(data.aiaAmount, "current", "ct-comp:AnnualInvestmentAllowance")}</td></tr>` : ""}
  ${data.wdaMainPool > 0 ? `<tr><td class="label">Writing-down allowance: main pool (18%)</td><td class="amount">${ixMoney(data.wdaMainPool, "current", "ct-comp:WritingDownAllowanceMainPool")}</td></tr>` : ""}
  ${data.wdaSpecialRate > 0 ? `<tr><td class="label">Writing-down allowance: special rate pool (6%)</td><td class="amount">${ixMoney(data.wdaSpecialRate, "current", "ct-comp:WritingDownAllowanceSpecialRatePool")}</td></tr>` : ""}
  ${data.fyaAmount > 0 ? `<tr><td class="label">First-year allowances</td><td class="amount">${ixMoney(data.fyaAmount, "current", "ct-comp:FirstYearAllowance")}</td></tr>` : ""}
  ${data.sbaAmount > 0 ? `<tr><td class="label">Structures and buildings allowance</td><td class="amount">${ixMoney(data.sbaAmount, "current", "ct-comp:StructuresAndBuildingsAllowance")}</td></tr>` : ""}
  <tr class="subtotal"><td class="label">Total capital allowances</td><td class="amount">${ixMoney(data.capitalAllowances, "current", "ct-comp:TotalCapitalAllowances")}</td></tr>
</table>
` : ""}

<h2>Other Income</h2>
<table>
  ${data.bankInterest > 0 ? `<tr><td class="label">Bank and building society interest (Box 170)</td><td class="amount">${ixMoney(data.bankInterest, "current", "ct-comp:IncomeFromNonTradingLoanRelationships")}</td></tr>` : ""}
  ${data.annualPayments > 0 ? `<tr><td class="label">Annual payments not otherwise charged (Box 172)</td><td class="amount">${ixMoney(data.annualPayments, "current", "ct-comp:AnnualPaymentsNotOtherwiseCharged")}</td></tr>` : ""}
  ${data.propertyIncome > 0 ? `<tr><td class="label">Income from UK property (Box 190)</td><td class="amount">${ixMoney(data.propertyIncome, "current", "ct-comp:IncomeFromUKLandAndBuildings")}</td></tr>` : ""}
  ${data.nonExemptDividends > 0 ? `<tr><td class="label">Non-exempt dividends (Box 195)</td><td class="amount">${ixMoney(data.nonExemptDividends, "current", "ct-comp:NonExemptDividendsOrDistributions")}</td></tr>` : ""}
  ${data.otherIncome > 0 ? `<tr><td class="label">Other income (Box 200)</td><td class="amount">${ixMoney(data.otherIncome, "current", "ct-comp:IncomeNotFallingUnderAnyOtherHeading")}</td></tr>` : ""}
</table>

${data.chargeableGains > 0 ? `
<h2>Chargeable Gains</h2>
<table>
  <tr><td class="label">Gross chargeable gains (Box 210)</td><td class="amount">${ixMoney(data.grossChargeableGains, "current", "ct-comp:GrossChargeableGains")}</td></tr>
  ${data.allowableLosses > 0 ? `<tr><td class="label">Allowable losses (Box 215)</td><td class="amount">(${ixMoney(data.allowableLosses, "current", "ct-comp:AllowableLossesIncludingLossesBroughtForward")})</td></tr>` : ""}
  <tr class="subtotal"><td class="label">Net chargeable gains (Box 205)</td><td class="amount">${ixMoney(data.chargeableGains, "current", "ct-comp:NetChargeableGains")}</td></tr>
</table>
` : ""}

<h2>Tax Computation</h2>
<table>
  <tr><td class="label">Profits before qualifying donations and group relief (Box 235)</td><td class="amount">${ixMoney(data.profitsBeforeDonations, "current", "ct-comp:ProfitsBeforeOtherDeductionsAndReliefs")}</td></tr>
  ${data.charitableDonations > 0 ? `<tr><td class="label">Qualifying charitable donations (Box 225)</td><td class="amount">(${ixMoney(data.charitableDonations, "current", "ct-comp:QualifyingDonations")})</td></tr>` : ""}
  ${data.groupReliefClaimed > 0 ? `<tr><td class="label">Group relief claimed</td><td class="amount">(${ixMoney(data.groupReliefClaimed, "current", "ct-comp:GroupReliefClaimed")})</td></tr>` : ""}
  ${data.lossCarryBack > 0 ? `<tr><td class="label">Loss carry-back</td><td class="amount">(${ixMoney(data.lossCarryBack, "current", "ct-comp:LossCarriedBack")})</td></tr>` : ""}
  <tr class="subtotal"><td class="label"><strong>Profits chargeable to Corporation Tax (Box 315)</strong></td><td class="amount"><strong>${ixMoney(data.profitsChargeable, "current", "ct-comp:ProfitsChargeableToCorporationTax")}</strong></td></tr>
</table>

<table>
  <tr><td class="label">Tax at main rate 25% (Box 430)</td><td class="amount">${ixMoney(data.taxAtMainRate, "current", "ct-comp:CorporationTaxAtMainRate")}</td></tr>
  ${data.marginalRelief > 0 ? `<tr><td class="label">Less: Marginal relief (Box 435)</td><td class="amount">(${ixMoney(data.marginalRelief, "current", "ct-comp:MarginalRelief")})</td></tr>` : ""}
  <tr class="subtotal"><td class="label"><strong>Corporation Tax chargeable (Box 440)</strong></td><td class="amount"><strong>${ixMoney(data.taxChargeable, "current", "ct-comp:CorporationTaxChargeable")}</strong></td></tr>
  ${data.incomeTaxDeducted > 0 ? `<tr><td class="label">Less: Income tax deducted at source (Box 445)</td><td class="amount">(${ixMoney(data.incomeTaxDeducted, "current", "ct-comp:IncomeTaxSufferedOnCompanyIncome")})</td></tr>` : ""}
  <tr class="total"><td class="label"><strong>Corporation Tax payable (Box 455)</strong></td><td class="amount"><strong>${ixMoney(data.ctPayable, "current", "ct-comp:TaxPayable")}</strong></td></tr>
</table>

${data.rdEnhancedExpenditure > 0 ? `
<h2>R&D Tax Relief</h2>
<table>
  <tr><td class="label">Enhanced R&D expenditure (Box 530)</td><td class="amount">${ixMoney(data.rdEnhancedExpenditure, "current", "ct-comp:RDEnhancedExpenditure")}</td></tr>
  ${data.rdTaxCredit > 0 ? `<tr><td class="label">R&D tax credit</td><td class="amount">${ixMoney(data.rdTaxCredit, "current", "ct-comp:RDTaxCredit")}</td></tr>` : ""}
</table>
` : ""}

<h2>Augmented Profits</h2>
<table>
  <tr><td class="label">Profits chargeable to Corporation Tax (Box 315)</td><td class="amount">${ixMoney(data.profitsChargeable, "current", "ct-comp:ProfitsChargeableToCorporationTax")}</td></tr>
  ${data.exemptDividends > 0 ? `<tr><td class="label">Plus: Exempt ABGH dividends (Box 510)</td><td class="amount">${ixMoney(data.exemptDividends, "current", "ct-comp:FrankedInvestmentIncome")}</td></tr>` : ""}
  <tr class="subtotal"><td class="label">Augmented profits</td><td class="amount">${ixMoney(data.profitsChargeable + data.exemptDividends, "current", "ct-comp:AugmentedProfits")}</td></tr>
  <tr><td class="label">Number of associated companies (Box 515)</td><td class="amount">${data.associatedCompanies + 1}</td></tr>
</table>

<p style="margin-top:2em;font-size:9pt;color:#666;">
  Prepared by TaxCorn (taxcorn.co.uk) on ${now}. This document is tagged with Inline XBRL
  for electronic filing with HM Revenue and Customs.
</p>
</body>
</html>`;
}

export function generateAccountsIxbrl(data: CT600Data): string {
  const periodStart = isoDate(data.accountingPeriodFrom);
  const periodEnd = isoDate(data.accountingPeriodTo);
  const isMicro = data.accountsType === "MICRO_ENTITY";
  const equity = data.totalAssets - data.totalLiabilities;
  const now = new Date().toISOString().slice(0, 10);

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml"
      xmlns:ix="http://www.xbrl.org/2013/inlineXBRL"
      xmlns:ixt="http://www.xbrl.org/inlineXBRL/transformation/2020-02-12"
      xmlns:xbrli="http://www.xbrl.org/2003/instance"
      xmlns:link="http://www.xbrl.org/2003/linkbase"
      xmlns:xlink="http://www.w3.org/1999/xlink"
      xmlns:uk-gaap="http://www.xbrl.org/uk/gaap/core/2024-01-01"
      xmlns:uk-bus="http://www.xbrl.org/uk/reports/bus/2024-01-01"
      xmlns:uk-direp="http://www.xbrl.org/uk/reports/direp/2024-01-01"
      xml:lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${isMicro ? "Micro-entity" : "Small Company"} Accounts - ${esc(data.companyName)}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 10pt; margin: 2cm; }
    h1 { font-size: 14pt; text-align: center; }
    h2 { font-size: 12pt; margin-top: 1.5em; border-bottom: 1px solid #333; }
    table { width: 100%; border-collapse: collapse; margin: 0.5em 0; }
    td { padding: 4px 8px; }
    td.label { width: 70%; }
    td.amount { text-align: right; width: 30%; font-family: monospace; }
    .total td { font-weight: bold; border-top: 2px solid #333; }
  </style>
</head>
<body>
<ix:header>
  <ix:hidden>
    <ix:references>
      <link:schemaRef xlink:type="simple"
        xlink:href="${isMicro
          ? "http://www.xbrl.org/uk/gaap/core/2024-01-01/uk-gaap-frs105-2024-01-01.xsd"
          : "http://www.xbrl.org/uk/gaap/core/2024-01-01/uk-gaap-frs102-2024-01-01.xsd"}" />
    </ix:references>
  </ix:hidden>
  <ix:resources>
    <xbrli:context id="current">
      <xbrli:entity><xbrli:identifier scheme="http://www.companieshouse.gov.uk">${esc(data.companyNumber)}</xbrli:identifier></xbrli:entity>
      <xbrli:period><xbrli:startDate>${periodStart}</xbrli:startDate><xbrli:endDate>${periodEnd}</xbrli:endDate></xbrli:period>
    </xbrli:context>
    <xbrli:context id="instant-end">
      <xbrli:entity><xbrli:identifier scheme="http://www.companieshouse.gov.uk">${esc(data.companyNumber)}</xbrli:identifier></xbrli:entity>
      <xbrli:period><xbrli:instant>${periodEnd}</xbrli:instant></xbrli:period>
    </xbrli:context>
    <xbrli:unit id="GBP"><xbrli:measure>iso4217:GBP</xbrli:measure></xbrli:unit>
  </ix:resources>
</ix:header>

<h1>${esc(data.companyName)}</h1>
<p style="text-align:center;">
  ${ixText(data.companyNumber, "current", "uk-bus:UKCompaniesHouseRegisteredNumber")}<br />
  ${isMicro ? "Micro-entity accounts prepared under FRS 105" : "Small company accounts prepared under FRS 102 Section 1A"}
</p>
<p style="text-align:center;">
  For the period ${ixDate(data.accountingPeriodFrom, "current", "uk-bus:StartDateForPeriodCoveredByReport")}
  to ${ixDate(data.accountingPeriodTo, "current", "uk-bus:EndDateForPeriodCoveredByReport")}
</p>

<h2>Balance Sheet as at ${isoDate(data.accountingPeriodTo)}</h2>
<table>
  <tr><td class="label">Total assets</td><td class="amount">${ixMoney(data.totalAssets, "instant-end", "uk-gaap:TotalAssets")}</td></tr>
  <tr><td class="label">Total liabilities</td><td class="amount">(${ixMoney(data.totalLiabilities, "instant-end", "uk-gaap:TotalLiabilities")})</td></tr>
  <tr class="total"><td class="label">Net assets</td><td class="amount">${ixMoney(equity, "instant-end", "uk-gaap:NetAssetsLiabilities")}</td></tr>
</table>

<h2>Capital and Reserves</h2>
<table>
  <tr class="total"><td class="label">Shareholders' funds</td><td class="amount">${ixMoney(equity, "instant-end", "uk-gaap:ShareholderFunds")}</td></tr>
</table>

${isMicro ? `
<h2>Notes</h2>
<p>For the year ending ${isoDate(data.accountingPeriodTo)}, the company was entitled to exemption from
audit under section 477 of the Companies Act 2006 relating to small companies.</p>
<p>The members have not required the company to obtain an audit of its accounts for the
year in question in accordance with section 476.</p>
<p>The directors acknowledge their responsibilities for complying with the requirements of
the Act with respect to accounting records and the preparation of accounts.</p>
<p>These accounts have been prepared in accordance with the micro-entity provisions.</p>
` : `
<h2>Directors' Report</h2>
<p>The directors present their report and the financial statements for the period ended
${isoDate(data.accountingPeriodTo)}.</p>
<p>The company was entitled to exemption from audit under section 477 of the Companies Act 2006.</p>
<p>The directors have taken advantage of the small companies' exemption in preparing the
directors' report.</p>
`}

<p style="margin-top:2em;">
  <strong>Approved by the board and signed on its behalf by</strong><br /><br />
  ${data.directors[0]?.name ? esc(data.directors[0].name) : "Director"}<br />
  Director<br />
  Date: ${now}
</p>

<p style="margin-top:2em;font-size:9pt;color:#666;">
  Prepared by TaxCorn (taxcorn.co.uk). Tagged with Inline XBRL for electronic filing.
</p>
</body>
</html>`;
}
