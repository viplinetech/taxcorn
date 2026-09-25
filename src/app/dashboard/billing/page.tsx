"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Crown, CreditCard, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { invoices, mockUser, formatCurrency, formatDate } from "@/lib/mock-data";
import type { PlanKey, PricingPlanData } from "@/lib/pricing";
import { formatPrice, formatPricePeriod } from "@/lib/pricing";

const PLAN_LABELS: { key: PlanKey; name: string; current?: boolean }[] = [
  { key: "vat", name: "VAT Only" },
  { key: "incomeTax", name: "Income Tax Only" },
  { key: "bundle", name: "VAT + Income Tax Bundle", current: true },
  { key: "ct600", name: "Corporation Tax CT600" },
];

export default function BillingPage() {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [plans, setPlans] = useState<Record<PlanKey, PricingPlanData> | null>(null);

  useEffect(() => {
    fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans) setPlans(data.plans);
      })
      .catch(() => {});
  }, []);

  const currentPrice = plans?.bundle ? formatPrice(plans.bundle.price) : "£29.99";

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Billing &amp; Subscription</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your plan, payment method and invoices.</p>
      </div>

      <Card className="p-5 md:p-6 relative overflow-hidden border-[var(--teal)]/40">
        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[var(--teal)] px-2.5 py-0.5 text-xs font-semibold text-foreground">
          <Crown className="h-3 w-3" /> VIP
        </span>
        <p className="text-xs font-medium text-muted-foreground">Current Plan</p>
        <h2 className="mt-1 font-heading text-xl font-bold text-foreground">{mockUser.plan}</h2>
        <p className="mt-1 font-mono text-2xl font-semibold">{currentPrice}<span className="text-sm text-muted-foreground font-sans"> /year</span></p>
        <p className="mt-2 text-sm text-muted-foreground">Next renewal: 1 Jul 2027 · Includes VAT and Income Tax MTD filing</p>
        <Button className="mt-4 min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">Upgrade Plan</Button>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><CreditCard className="h-5 w-5 text-[var(--navy)]" /> Payment Method</h2>
        <div className="flex items-center justify-between rounded-xl border border-border p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-14 items-center justify-center rounded bg-[var(--navy)] font-mono text-[10px] font-bold text-white">VISA</span>
            <div>
              <p className="text-sm font-medium font-mono">•••• •••• •••• 4242</p>
              <p className="text-xs text-muted-foreground">Expires 08/29</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="min-h-[40px]" onClick={() => toast.info("Redirecting to payment...")}>Update Payment Method</Button>
        </div>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Invoice History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Description</th>
                <th className="pb-2 font-medium">Amount</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium text-right">Download</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border last:border-0">
                  <td className="py-3.5 pr-3 font-mono whitespace-nowrap">{formatDate(inv.date)}</td>
                  <td className="py-3.5 pr-3">{inv.description}</td>
                  <td className="py-3.5 pr-3 font-mono">{formatCurrency(inv.amount)}</td>
                  <td className="py-3.5 pr-3"><StatusBadge status="Paid" /></td>
                  <td className="py-3.5 text-right">
                    <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5" onClick={() => toast.info("Your invoice PDF is downloading…")}>
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Available Plans</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PLAN_LABELS.map((p) => (
            <div key={p.key} className={`rounded-lg border p-4 ${p.current ? "border-[var(--teal)] bg-[var(--teal)]/5" : "border-border"}`}>
              <p className="text-sm font-medium">{p.name}</p>
              <p className="mt-1 font-mono text-lg font-semibold">
                {plans ? formatPricePeriod(plans[p.key]) : "…"}
              </p>
              {p.current ? (
                <span className="mt-2 inline-block text-xs font-medium text-[var(--teal)]">Current plan</span>
              ) : (
                <Button size="sm" variant="outline" className="mt-2 min-h-[40px]">Switch</Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="text-center">
        <button onClick={() => setCancelOpen(true)} className="text-sm text-muted-foreground underline underline-offset-2 hover:text-[#B91C1C]">
          Cancel subscription
        </button>
      </div>

      <ConfirmationModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="We're sorry to see you go"
        description="Here's what you'll lose: automatic HMRC obligation syncing, unlimited draft returns, and priority email support. You can keep filing until your current period ends on 1 Jul 2027."
        confirmLabel="Cancel Subscription"
        cancelLabel="Keep My Plan"
        variant="destructive"
        onConfirm={() => {
          setCancelOpen(false);
          toast.success("Your subscription will end on 1 Jul 2027. You can resubscribe any time.");
        }}
      />
    </div>
  );
}
