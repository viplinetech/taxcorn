"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { HmrcConnectModal } from "@/components/shared/hmrc-connect-modal";
import { HmrcConnectionGate } from "@/components/shared/hmrc-connection-gate";
import { useHmrcConnection } from "@/lib/use-hmrc-connection";
import { expenseCategories } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/format";

export default function QuarterlyUpdatePage({
  params,
}: {
  params: Promise<{ taxYear: string; quarter: string }>;
}) {
  const { taxYear, quarter } = use(params);
  const quarterNum = parseInt(quarter.replace(/\D/g, ""), 10) || 1;
  const [obligationFound, setObligationFound] = useState<boolean | null>(null);
  const { connection, isConnected, loading: hmrcLoading, refetch: refetchHmrc } = useHmrcConnection();
  const [connectModalDismissed, setConnectModalDismissed] = useState(false);

  useEffect(() => {
    fetch(`/api/income-tax/obligations/${taxYear}/${quarter}`)
      .then((res) => setObligationFound(res.ok));
  }, [taxYear, quarter]);

  const [turnover, setTurnover] = useState("");
  const [otherIncome, setOtherIncome] = useState("");
  const [expenses, setExpenses] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const totalIncome = (parseFloat(turnover) || 0) + (parseFloat(otherIncome) || 0);
  const totalExpenses = useMemo(
    () => Object.values(expenses).reduce((sum, v) => sum + (parseFloat(v) || 0), 0),
    [expenses]
  );
  const profit = totalIncome - totalExpenses;

  async function handleSubmit() {
    setConfirmOpen(false);
    setSubmitting(true);
    const res = await fetch("/api/income-tax/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taxYear,
        quarter: quarterNum,
        turnover: parseFloat(turnover) || 0,
        otherIncome: parseFloat(otherIncome) || 0,
        expenses: Object.fromEntries(Object.entries(expenses).map(([k, v]) => [k, parseFloat(v) || 0])),
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      if (body.code === "SUBSCRIPTION_REQUIRED") {
        toast.error(body.error ?? "An active subscription is required to submit.", {
          action: { label: "View plans", onClick: () => (window.location.href = "/dashboard/billing") },
        });
        return;
      }
      toast.error(body.error ?? "Couldn't save your quarterly update. Please try again.");
      return;
    }
    const data = await res.json();
    setSubmitted(true);
    toast.success(
      data.hmrcLive
        ? `Quarterly update for Q${quarterNum} ${taxYear} submitted to HMRC.`
        : `Quarterly update for Q${quarterNum} ${taxYear} saved. Direct HMRC submission isn't live on this account yet.`
    );
  }

  if (obligationFound === null) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }

  if (obligationFound === false) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">This quarterly update isn&apos;t available on your account.</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/income-tax">Back to Income Tax</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Link href="/dashboard/income-tax" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Income Tax
        </Link>
        <h1 className="mt-2 font-heading text-2xl md:text-3xl font-bold text-foreground">
          Quarterly Update: Q{quarterNum} {taxYear}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 md:p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold">Income</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="turnover">Turnover / Sales income</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                  <Input id="turnover" inputMode="decimal" placeholder="e.g. 12,500.00" value={turnover}
                    onChange={(e) => setTurnover(e.target.value)} className="h-12 pl-7 font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="other-income">Other business income</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                  <Input id="other-income" inputMode="decimal" placeholder="e.g. 500.00" value={otherIncome}
                    onChange={(e) => setOtherIncome(e.target.value)} className="h-12 pl-7 font-mono" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 md:p-6 space-y-2">
            <h2 className="font-heading text-lg font-semibold mb-2">Allowable Expenses</h2>
            <Accordion type="multiple" className="w-full">
              {expenseCategories.map((cat) => (
                <AccordionItem key={cat.key} value={cat.key}>
                  <AccordionTrigger className="text-sm hover:no-underline">
                    <span className="flex items-center gap-2">
                      {cat.label}
                      {expenses[cat.key] && (
                        <span className="font-mono text-xs text-[var(--forest)]">{formatCurrency(parseFloat(expenses[cat.key]) || 0)}</span>
                      )}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex items-center gap-2 pt-1">
                      <div className="relative flex-1">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                        <Input
                          inputMode="decimal"
                          placeholder="0.00"
                          value={expenses[cat.key] ?? ""}
                          onChange={(e) => setExpenses((ex) => ({ ...ex, [cat.key]: e.target.value }))}
                          className="h-11 pl-7 font-mono"
                        />
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" className="flex h-9 w-9 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={`Help for ${cat.label}`}>
                            <HelpCircle className="h-4 w-4" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-sm">{cat.hint}</TooltipContent>
                      </Tooltip>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Card>

          {!hmrcLoading && <HmrcConnectionGate connection={connection ?? null} onDisconnected={refetchHmrc} />}

          <div className="flex items-center justify-end flex-wrap gap-3">
            <Button
              disabled={submitted || submitting || totalIncome === 0 || !isConnected}
              onClick={() => setConfirmOpen(true)}
              className="min-h-[52px] px-8 btn-sweep rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
            >
              {submitted ? "Saved" : submitting ? "Saving…" : "Save Quarterly Update"}
            </Button>
          </div>
        </div>

        <Card className="p-5 h-fit lg:sticky lg:top-20 space-y-3">
          <h2 className="font-heading text-base font-semibold">Running Totals</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Income</span>
              <span className="font-mono font-medium">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expenses</span>
              <span className="font-mono font-medium">{formatCurrency(totalExpenses)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base">
              <span className="font-medium">Profit</span>
              <span className={`font-mono font-bold ${profit >= 0 ? "text-[var(--forest)]" : "text-[#B91C1C]"}`}>
                {formatCurrency(profit)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={process.env.NEXT_PUBLIC_HMRC_LIVE === "true" ? "Submit this quarterly update to HMRC?" : "Save this quarterly update?"}
        description={
          process.env.NEXT_PUBLIC_HMRC_LIVE === "true"
            ? "This will be submitted directly to HMRC."
            : "This will record your quarterly update. Direct submission to HMRC isn't live on this account yet."
        }
        confirmLabel={process.env.NEXT_PUBLIC_HMRC_LIVE === "true" ? "Submit to HMRC" : "Save Update"}
        variant="gold"
        onConfirm={handleSubmit}
      />

      <HmrcConnectModal
        open={!hmrcLoading && !isConnected && !connectModalDismissed}
        onSkip={() => setConnectModalDismissed(true)}
      />
    </div>
  );
}
