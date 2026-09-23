import { prisma } from "@/lib/prisma";

export async function getSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return {
    lightLogoUrl: settings?.lightLogoUrl ?? null,
    darkLogoUrl: settings?.darkLogoUrl ?? null,
    siteIndexable: settings?.siteIndexable ?? true,
  };
}
