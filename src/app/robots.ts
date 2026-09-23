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
    // No sitemap.xml exists yet — add one and reference it here once it does,
    // rather than pointing crawlers at a 404.
  };
}
