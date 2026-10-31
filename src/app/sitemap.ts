import type { MetadataRoute } from "next";

// Public, indexable pages only. Dashboard, staff and API routes are excluded (see robots.ts).
const PATHS = [
  "",
  "/about",
  "/how-it-works",
  "/pricing",
  "/help",
  "/contact",
  "/blog",
  "/privacy",
  "/terms",
  "/cookies",
  "/security",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXTAUTH_URL || "https://taxcorn.co.uk").replace(/\/$/, "");
  return PATHS.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/blog" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
