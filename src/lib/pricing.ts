import { prisma } from "@/lib/prisma";

export const PLAN_KEYS = ["vat", "incomeTax", "bundle", "ct600"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

export type PricingPlanData = {
  key: PlanKey;
  price: number;
  period: string;
  badge: string | null;
  highlight: boolean;
  features: string[];
};

// Hardcoded fallback matching the values the site shipped with, used only if a plan
// row is somehow missing from the database (e.g. before the first seed runs).
const FALLBACK: Record<PlanKey, PricingPlanData> = {
  vat: { key: "vat", price: 19.99, period: "year", badge: null, highlight: false, features: [] },
  incomeTax: { key: "incomeTax", price: 19.99, period: "year", badge: null, highlight: false, features: [] },
  bundle: { key: "bundle", price: 29.99, period: "year", badge: "Most popular", highlight: true, features: [] },
  ct600: { key: "ct600", price: 49.99, period: "filing", badge: null, highlight: false, features: [] },
};

export async function getPricingPlans(): Promise<Record<PlanKey, PricingPlanData>> {
  const rows = await prisma.pricingPlan.findMany();
  const byKey = new Map(rows.map((r) => [r.key, r]));

  const result = {} as Record<PlanKey, PricingPlanData>;
  for (const key of PLAN_KEYS) {
    const row = byKey.get(key);
    result[key] = row
      ? {
          key,
          price: Number(row.price),
          period: row.period,
          badge: row.badge,
          highlight: row.highlight,
          features: Array.isArray(row.features) ? (row.features as string[]) : [],
        }
      : FALLBACK[key];
  }
  return result;
}

export function formatPrice(price: number): string {
  return `£${price.toFixed(2)}`;
}

export function formatPricePeriod(plan: PricingPlanData, style: "long" | "short" = "long"): string {
  const unit = plan.period === "year" ? (style === "short" ? "yr" : "year") : "filing";
  return `${formatPrice(plan.price)}/${unit}`;
}
