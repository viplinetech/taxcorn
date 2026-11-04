"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Crown, CreditCard, Receipt } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/format";
import type { PlanKey, PricingPlanData } from "@/lib/pricing";
import { formatPricePeriod } from "@/lib/pricing";

// Corporation Tax stays free while we're going through HMRC registration - only
// VAT, Income Tax and the Bundle are purchasable through Stripe for now.
const PAYABLE_PLANS: PlanKey[] = ["vat", "incomeTax", "bundle"];

const PLAN_LABELS: { key: PlanKey; name: string; subscriptionKey: string }[] = [
  { key: "vat", name: "VAT Only", subscriptionKey: "VAT_ONLY" },
  { key: "incomeTax", name: "Income Tax Only", subscriptionKey: "INCOME_TAX_ONLY" },
  { key: "bundle", name: "VAT + Income Tax Bundle", subscriptionKey: "BUNDLE" },
  { key: "ct600", name: "Corporation Tax CT600", subscriptionKey: "CT600" },
];

type Subscription = {
  plan: string;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

export default function BillingPage() {
  const [plans, setPlans] = useState<Record<PlanKey, PricingPlanData> | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null | undefined>(undefined);
  const [startingCheckout, setStartingCheckout] = useState<PlanKey | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);

  async function startCheckout(plan: PlanKey) {
    setStartingCheckout(plan);
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      toast.error(data.error ?? "Couldn't start checkout. Please try again.");
      setStartingCheckout(null);
      return;
    }
    window.location.href = data.url;
  }

  async function openPortal() {
    setOpeningPortal(true);
    const res = await fetch("/api/billing/portal", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setOpeningPortal(false);
    if (!res.ok || !data.url) {
      toast.error(data.error ?? "Couldn't open billing management. Please try again.");
      return;
    }
    window.location.href = data.url;
  }

  useEffect(() => {
    fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans) setPlans(data.plans);
      })
      .catch(() => {});
    fetch("/api/account/subscription")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setSubscription(data?.subscription ?? null))
      .catch(() => setSubscription(null));
  }, []);

  const currentPlanLabel = subscription ? PLAN_LABELS.find((p) => p.subscriptionKey === subscription.plan)?.name ?? subscription.plan : "No active plan";
  const currentPrice = subscription
    ? plans?.[PLAN_LABELS.find((p) => p.subscriptionKey === subscription.plan)?.key ?? "bundle"]
    : null;

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Billing &amp; Subscription</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your plan, payment method and invoices.</p>
      </div>

      <Card className="p-5 md:p-6 relative overflow-hidden border-[var(--teal)]/40">
        {subscription?.status === "ACTIVE" && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[var(--teal)] px-2.5 py-0.5 text-xs font-semibold text-foreground">
            <Crown className="h-3 w-3" /> Active
          </span>
        )}
        <p className="text-xs font-medium text-muted-foreground">Current Plan</p>
        <h2 className="mt-1 font-heading text-xl font-bold text-foreground">{currentPlanLabel}</h2>
        {currentPrice && (
          <p className="mt-1 font-mono text-2xl font-semibold">
            £{Number(currentPrice.price).toFixed(2)}
            <span className="text-sm text-muted-foreground font-sans"> /{currentPrice.period}</span>
          </p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          {subscription?.currentPeriodEnd
            ? `Next renewal: ${formatDate(subscription.currentPeriodEnd)}`
            : subscription
            ? "No renewal date on file"
            : "You don't have an active subscription yet"}
        </p>
        {subscription?.status === "ACTIVE" ? (
          <Button onClick={openPortal} disabled={openingPortal} className="mt-4 min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            {openingPortal ? "Opening…" : "Manage Plan"}
          </Button>
        ) : (
          <Button asChild className="mt-4 min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
            <Link href="/pricing">Choose a Plan</Link>
          </Button>
        )}
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><CreditCard className="h-5 w-5 text-[var(--navy)]" /> Payment Method</h2>
        <div className="flex items-center justify-between rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">
            {subscription?.status === "ACTIVE" ? "Managed securely through Stripe." : "No payment method on file yet."}
          </p>
          {subscription?.status === "ACTIVE" ? (
            <Button variant="outline" size="sm" className="min-h-[40px]" onClick={openPortal} disabled={openingPortal}>
              {openingPortal ? "Opening…" : "Manage"}
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm" className="min-h-[40px]">
              <Link href="/pricing">Add payment method</Link>
            </Button>
          )}
        </div>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Invoice History</h2>
        <EmptyState
          icon={Receipt}
          headline="No invoices yet"
          subtext="Your billing invoices will appear here once you have an active paid subscription."
        />
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Available Plans</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PLAN_LABELS.map((p) => {
            const isCurrent = subscription?.plan === p.subscriptionKey;
            return (
              <div key={p.key} className={`rounded-lg border p-4 ${isCurrent ? "border-[var(--teal)] bg-[var(--teal)]/5" : "border-border"}`}>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="mt-1 font-mono text-lg font-semibold">
                  {plans ? formatPricePeriod(plans[p.key]) : "…"}
                </p>
                {isCurrent ? (
                  <span className="mt-2 inline-block text-xs font-medium text-[var(--teal)]">Current plan</span>
                ) : PAYABLE_PLANS.includes(p.key) ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 min-h-[40px]"
                    onClick={() => startCheckout(p.key)}
                    disabled={startingCheckout !== null}
                  >
                    {startingCheckout === p.key ? "Redirecting…" : "Switch"}
                  </Button>
                ) : (
                  <Button asChild size="sm" variant="outline" className="mt-2 min-h-[40px]">
                    <Link href="/pricing">Learn more</Link>
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {subscription?.status === "ACTIVE" && (
        <div className="text-center">
          <button
            onClick={openPortal}
            disabled={openingPortal}
            className="text-sm text-muted-foreground underline underline-offset-2 hover:text-[#B91C1C]"
          >
            Cancel your subscription
          </button>
        </div>
      )}
    </div>
  );
}
