import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/site-settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { siteIndexable } = await getSiteSettings().catch(() => ({ siteIndexable: true }));

  if (!siteIndexable) {
    // Admin has switched crawling off from /taxcornbackoffice/settings: block everything.
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/taxcornbackoffice", "/api"],
    },
    sitemap: `${(process.env.NEXTAUTH_URL || "https://taxcorn.co.uk").replace(/\/$/, "")}/sitemap.xml`,
  };
}
