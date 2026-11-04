import { prisma } from "@/lib/prisma";
import type { SubscriptionPlan } from "@prisma/client";

export type PayableProduct = "vat" | "incomeTax";

const COVERING_PLANS: Record<PayableProduct, SubscriptionPlan[]> = {
  vat: ["VAT_ONLY", "BUNDLE"],
  incomeTax: ["INCOME_TAX_ONLY", "BUNDLE"],
};

// Submitting a return (not just saving a draft) requires an active, paid subscription
// covering that product. Group relief/R&D-style gating lives in the CT600 route
// instead, since Corporation Tax stays free during HMRC registration.
export async function hasActiveSubscriptionFor(userId: string, product: PayableProduct): Promise<boolean> {
  const subscription = await prisma.subscription.findFirst({
    where: { userId, status: "ACTIVE", plan: { in: COVERING_PLANS[product] } },
  });
  return !!subscription;
}
