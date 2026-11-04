import Stripe from "stripe";

// Single shared Stripe client. Throws at call time (not import time) if the key is
// missing, so pages that don't touch billing still render fine without it configured.
let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  client = new Stripe(key);
  return client;
}

export type PayablePlanKey = "vat" | "incomeTax" | "bundle";

const PRICE_ENV: Record<PayablePlanKey, string | undefined> = {
  vat: process.env.STRIPE_VAT_PRICE_ID,
  incomeTax: process.env.STRIPE_INCOME_TAX_PRICE_ID,
  bundle: process.env.STRIPE_BUNDLE_PRICE_ID,
};

const SUBSCRIPTION_PLAN: Record<PayablePlanKey, "VAT_ONLY" | "INCOME_TAX_ONLY" | "BUNDLE"> = {
  vat: "VAT_ONLY",
  incomeTax: "INCOME_TAX_ONLY",
  bundle: "BUNDLE",
};

export function priceIdFor(plan: PayablePlanKey): string {
  const id = PRICE_ENV[plan];
  if (!id) throw new Error(`No Stripe price configured for plan "${plan}".`);
  return id;
}

export function subscriptionPlanFor(plan: PayablePlanKey) {
  return SUBSCRIPTION_PLAN[plan];
}

export function ct600PriceId(): string {
  const id = process.env.STRIPE_CT600_PRICE_ID;
  if (!id) throw new Error("STRIPE_CT600_PRICE_ID is not set.");
  return id;
}
