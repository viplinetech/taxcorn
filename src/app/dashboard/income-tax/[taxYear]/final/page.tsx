"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { HmrcConnectModal } from "@/components/shared/hmrc-connect-modal";
import { HmrcConnectionGate } from "@/components/shared/hmrc-connection-gate";
import { useHmrcConnection } from "@/lib/use-hmrc-connection";
import { formatCurrency } from "@/lib/format";

const additionalSources = [
  { key: "employment", label: "Employment income (PAYE)" },
  { key: "dividends", label: "Dividends" },
  { key: "savings", label: "Savings interest" },
  { key: "gains", label: "Capital gains" },
  { key: "other", label: "Other income" },
];

export default function FinalDeclarationPage({
  params,
}: {
  params: Promise<{ taxYear: string }>;
}) {
  const { taxYear } = use(params);
  const [quarters, setQuarters] = useState<{ quarter: number; netProfit: number }[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [additional, setAdditional] = useState<Record<string, string>>({});
  const [marriageAllowance, setMarriageAllowance] = useState(false);
  const [blindAllowance, setBlindAllowance] = useState(false);
  const [declared, setDeclared] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { connection, isConnected, loading: hmrcLoading, refetch: refetchHmrc } = useHmrcConnection();
  const [connectModalDismissed, setConnectModalDismissed] = useState(false);

  useEffect(() => {
    fetch(`/api/income-tax/summary/${taxYear}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setQuarters(data?.quarters ?? []))
      .finally(() => setLoadingSummary(false));
  }, [taxYear]);

  const quarterlyProfit = useMemo(() => quarters.reduce((sum, q) => sum + q.netProfit, 0), [quarters]);
  const additionalTotal = useMemo(
    () => Object.values(additional).reduce((s, v) => s + (parseFloat(v) || 0), 0),
    [additional]
  );
  const personalAllowance = 12570;
  const marriageRelief = marriageAllowance ? 1260 : 0;
  const blindRelief = blindAllowance ? 3070 : 0;
  const totalIncome = quarterlyProfit + additionalTotal;
  const taxableIncome = Math.max(0, totalIncome - personalAllowance - marriageRelief - blindRelief);
  // Simplified estimate at the basic rate only — not a real tax-band calculation.
  // Real Income Tax banding, Class 4 NICs, dividend/savings rates and Scottish
  // rates aren't implemented yet; treat this as a rough guide, not a filing figure.
  const estimatedTax = Math.round(taxableIncome * 0.2);

  function handleSubmit() {
    setConfirmOpen(false);
    setSubmitted(true);
    toast.success(`Final Declaration for ${taxYear} saved. Direct HMRC submission isn't live on this account yet.`);
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Link href="/dashboard/income-tax" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Income Tax
        </Link>
        <h1 className="mt-2 font-heading text-2xl md:text-3xl font-bold text-foreground">
          Final Declaration: {taxYear}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Confirm your full year figures. Direct HMRC submission isn&apos;t live on this account yet.</p>
      </div>

      <Card className="p-5 md:p-6">
        <h2 className="font-heading text-lg font-semibold mb-4">Annual Summary: Submitted Quarters</h2>
        {loadingSummary ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : quarters.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No quarterly updates have been saved for {taxYear} yet.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-4">
            {quarters.map((q) => (
              <div key={q.quarter} className="rounded-lg border border-border p-3 text-sm">
                <p className="font-medium">Q{q.quarter}</p>
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(q.netProfit)}</p>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Combined self-employment profit from your quarterly updates:{" "}
          <span className="font-mono font-medium text-foreground">{formatCurrency(quarterlyProfit)}</span>
        </p>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Additional Income Sources</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {additionalSources.map((s) => (
            <div key={s.key} className="space-y-1.5">
              <Label htmlFor={s.key}>{s.label}</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                <Input
                  id={s.key}
                  inputMode="decimal"
                  placeholder="0.00"
                  value={additional[s.key] ?? ""}
                  onChange={(e) => setAdditional((a) => ({ ...a, [s.key]: e.target.value }))}
                  className="h-12 pl-7 font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Allowances and Reliefs</h2>
        <div className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
          <span>Personal allowance (auto-applied)</span>
          <span className="font-mono font-medium">{formatCurrency(personalAllowance)}</span>
        </div>
        <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm cursor-pointer">
          <span className="flex items-center gap-3">
            <Checkbox checked={marriageAllowance} onCheckedChange={(c) => setMarriageAllowance(!!c)} />
            Marriage allowance
          </span>
          <span className="font-mono text-muted-foreground">{formatCurrency(1260)}</span>
        </label>
        <label className="flex items-center justify-between rounded-lg border border-border p-3 text-sm cursor-pointer">
          <span className="flex items-center gap-3">
            <Checkbox checked={blindAllowance} onCheckedChange={(c) => setBlindAllowance(!!c)} />
            Blind person&apos;s allowance
          </span>
          <span className="font-mono text-muted-foreground">{formatCurrency(3070)}</span>
        </label>
      </Card>

      <Card className="p-5 md:p-6 space-y-3">
        <h2 className="font-heading text-lg font-semibold">Tax Calculation Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Total income</span><span className="font-mono">{formatCurrency(totalIncome)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Allowances and reliefs</span><span className="font-mono">-{formatCurrency(personalAllowance + marriageRelief + blindRelief)}</span></div>
          <Separator />
          <div className="flex justify-between"><span className="text-muted-foreground">Taxable income</span><span className="font-mono">{formatCurrency(taxableIncome)}</span></div>
          <div className="flex justify-between text-base pt-1"><span className="font-medium">Estimated tax due</span><span className="font-mono font-bold text-foreground">{formatCurrency(estimatedTax)}</span></div>
        </div>
        <p className="text-xs text-muted-foreground">
          Rough estimate at the basic rate only. Doesn&apos;t yet account for higher/additional rate bands, Class 4 NICs,
          or dividend and savings tax rates.
        </p>
      </Card>

      <div className="flex items-start gap-3 rounded-lg border border-[var(--navy)]/15 bg-[var(--navy)]/5 p-4">
        <Checkbox id="final-declaration" checked={declared} onCheckedChange={(c) => setDeclared(!!c)} className="mt-0.5" />
        <label htmlFor="final-declaration" className="text-sm leading-relaxed">
          I declare this information is correct and complete to the best of my knowledge.
        </label>
      </div>

      {!hmrcLoading && <HmrcConnectionGate connection={connection ?? null} onDisconnected={refetchHmrc} />}

      <div className="flex justify-end">
        <Button
          disabled={!declared || submitted || !isConnected}
          onClick={() => setConfirmOpen(true)}
          className="min-h-[52px] px-8 btn-sweep rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
        >
          {submitted ? "Saved" : "Save Final Declaration"}
        </Button>
      </div>

      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Save your Final Declaration?"
        description="This will record your Final Declaration. Direct submission to HMRC isn't live on this account yet."
        confirmLabel="Save Declaration"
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
