// UK Corporation Tax computation for accounting periods from 1 April 2023 onward.
// Rates: 19% small profits rate up to the lower limit, 25% main rate above the
// upper limit, with marginal relief tapering the effective rate in between.
// Both limits are divided by (1 + number of associated companies).
//
// Marginal relief formula (standard fraction 3/200 for FY2023 onward):
//   taxAtMainRate = profitsChargeable * 25%
//   marginalRelief = (upperLimit - augmentedProfits) * (profitsChargeable / augmentedProfits) * 3/200
//   taxDue = taxAtMainRate - marginalRelief
//
// "Augmented profits" normally includes exempt dividends received from non-group
// companies; TaxCorn doesn't collect those, so augmented profits = profitsChargeable
// here, the correct simplification for a standalone company with no such dividends.

const SMALL_PROFITS_RATE = 0.19;
const MAIN_RATE = 0.25;
const MARGINAL_RELIEF_FRACTION = 3 / 200;
const LOWER_LIMIT_BASE = 50_000;
const UPPER_LIMIT_BASE = 250_000;

export function computeCorporationTax(profitsChargeable: number, associatedCompanies: number, exemptDividends = 0) {
  const divisor = 1 + Math.max(0, associatedCompanies);
  const lowerLimit = LOWER_LIMIT_BASE / divisor;
  const upperLimit = UPPER_LIMIT_BASE / divisor;

  if (profitsChargeable <= 0) {
    return { taxAtMainRate: 0, marginalRelief: 0, taxDue: 0, lowerLimit, upperLimit, band: "none" as const };
  }

  if (profitsChargeable <= lowerLimit) {
    // HMRC presents the small profits rate as Box 430 at 25% less relief in Box 435.
    const taxDue = Math.round(profitsChargeable * SMALL_PROFITS_RATE);
    const taxAtMainRate = Math.round(profitsChargeable * MAIN_RATE);
    return { taxAtMainRate, marginalRelief: taxAtMainRate - taxDue, taxDue, lowerLimit, upperLimit, band: "small" as const };
  }

  const taxAtMainRate = profitsChargeable * MAIN_RATE;

  if (profitsChargeable > upperLimit) {
    const taxDue = Math.round(taxAtMainRate);
    return { taxAtMainRate: taxDue, marginalRelief: 0, taxDue, lowerLimit, upperLimit, band: "main" as const };
  }

  // Marginal band. augmentedProfits = profitsChargeable here (see file note above);
  // kept as its own variable so the formula still reads correctly if exempt
  // distributions are added as an input later.
  const augmentedProfits = profitsChargeable + exemptDividends;
  const marginalRelief = (upperLimit - augmentedProfits) * (profitsChargeable / augmentedProfits) * MARGINAL_RELIEF_FRACTION;
  const taxDue = Math.round(taxAtMainRate - marginalRelief);
  return {
    taxAtMainRate: Math.round(taxAtMainRate),
    marginalRelief: Math.round(marginalRelief),
    taxDue,
    lowerLimit,
    upperLimit,
    band: "marginal" as const,
  };
}
