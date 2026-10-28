// Single source of truth for the legal entity behind TaxCorn. Shown on the About and
// Contact pages and used by the legal pages.
export const COMPANY = {
  legalName: "Unicorn Consulting Group Ltd.",
  tradingName: "TaxCorn",
  companyNumber: "12986940",
  jurisdiction: "England and Wales",
  registeredOffice: {
    lines: ["27 Old Gloucester Street", "London"],
    postcode: "WC1N 3AX",
    country: "United Kingdom",
  },
} as const;

export const registeredOfficeOneLine = [
  ...COMPANY.registeredOffice.lines,
  COMPANY.registeredOffice.postcode,
  COMPANY.registeredOffice.country,
].join(", ");
