import { prisma } from "@/lib/prisma";

export type MtdQuarter = { key: string; label: string; from: string; to: string; due: string };
export type MtdCalendar = { taxYearLabel: string; quarters: MtdQuarter[] };

const FALLBACK_SUPPORT_EMAIL = "support@taxcorn.co.uk";
const FALLBACK_LEGAL_TEXT =
  "Taxcorn.co.uk is a trademark of Unicorn Consulting Group Ltd. Registered in England and Wales, company no. 12986940.";

export async function getSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return {
    lightLogoUrl: settings?.lightLogoUrl ?? null,
    darkLogoUrl: settings?.darkLogoUrl ?? null,
    faviconUrl: settings?.faviconUrl ?? null,
    ogImageUrl: settings?.ogImageUrl ?? null,
    siteIndexable: settings?.siteIndexable ?? true,
    pricingVisible: settings?.pricingVisible ?? false,
    supportEmail: settings?.supportEmail ?? FALLBACK_SUPPORT_EMAIL,
    companyLegalText: settings?.companyLegalText ?? FALLBACK_LEGAL_TEXT,
    mtdCalendar: (settings?.mtdCalendar as unknown as MtdCalendar | null) ?? null,
  };
}
