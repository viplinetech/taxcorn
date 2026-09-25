import { NextResponse } from "next/server";
import { getPricingPlans } from "@/lib/pricing";

// Public, unauthenticated read — powers any client component that needs live prices
// (server components fetch getPricingPlans() directly and don't need this route).
export async function GET() {
  const plans = await getPricingPlans();
  return NextResponse.json({ plans });
}
