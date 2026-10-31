import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/site-settings";

// Public, unauthenticated read of the subset of site settings safe to expose to any
// visitor - used by client components (e.g. the global error boundary) that can't call
// a server component's getSiteSettings() directly.
export async function GET() {
  const { supportEmail, companyLegalText, pricingVisible } = await getSiteSettings();
  return NextResponse.json({ supportEmail, companyLegalText, pricingVisible });
}
