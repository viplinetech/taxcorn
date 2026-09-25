import { prisma } from "@/lib/prisma";
import { PLAN_KEYS } from "@/lib/pricing";
import { PricingPlanEditor } from "./pricing-plan-editor";

const PLAN_LABELS: Record<(typeof PLAN_KEYS)[number], string> = {
  vat: "VAT",
  incomeTax: "Income Tax",
  bundle: "VAT + Income Tax Bundle",
  ct600: "Corporation Tax (CT600)",
};

export default async function PricingAdminPage() {
  const rows = await prisma.pricingPlan.findMany();
  const byKey = new Map(rows.map((r) => [r.key, r]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Pricing</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Controls the price shown on the public Pricing page, homepage, billing page and Corporation Tax page.
          Changes go live instantly, no redeploy.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {PLAN_KEYS.map((key) => {
          const row = byKey.get(key);
          return (
            <PricingPlanEditor
              key={key}
              planKey={key}
              label={PLAN_LABELS[key]}
              initial={{
                price: row ? Number(row.price) : 0,
                period: (row?.period as "year" | "filing") ?? "year",
                badge: row?.badge ?? "",
                highlight: row?.highlight ?? false,
                features: Array.isArray(row?.features) ? (row!.features as string[]) : [],
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
