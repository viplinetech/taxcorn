"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FileText, CheckCircle2, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { HmrcConnectModal } from "@/components/shared/hmrc-connect-modal";
import { HmrcConnectionGate } from "@/components/shared/hmrc-connection-gate";
import { useHmrcConnection } from "@/lib/use-hmrc-connection";
import { formatCurrency } from "@/lib/format";

const TAX_YEARS = ["2025/26", "2024/25", "2023/24"];

export default function SelfAssessmentPage() {
  const [taxYear, setTaxYear] = useState(TAX_YEARS[0]);
  const [totalIncome, setTotalIncome] = useState("");
  const [totalExpenses, setTotalExpenses] = useState("");
  const [declared, setDeclared] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{ reference: string; taxDue: number } | null>(null);
  const { connection, isConnected, loading: hmrcLoading, refetch: refetchHmrc } = useHmrcConnection();
  const [connectModalDismissed, setConnectModalDismissed] = useState(false);

  const profit = useMemo(
    () => Math.max(0, (parseFloat(totalIncome) || 0) - (parseFloat(totalExpenses) || 0)),
    [totalIncome, totalExpenses]
  );
  const taxDue = Math.round(profit * 0.2);

  const canSubmit = totalIncome !== "" && totalExpenses !== "" && declared && isConnected;

  async function handleSubmit() {
    setSubmitting(true);
    setConfirmOpen(false);
    const res = await fetch("/api/self-assessment/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taxYear,
        totalIncome: parseFloat(totalIncome) || 0,
        totalExpenses: parseFloat(totalExpenses) || 0,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      toast.error("Couldn't submit your Self Assessment. Please try again.");
      return;
    }
    const data = await res.json();
    setSubmitted({ reference: data.reference, taxDue: data.taxDue });
    toast.success(`Self Assessment saved. Reference: ${data.reference}. Direct HMRC submission isn't live on this account yet.`);
  }

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md rounded-2xl p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest/10">
            <CheckCircle2 className="h-9 w-9 text-forest" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">Return saved</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your Self Assessment for {taxYear} has been recorded. Direct HMRC submission isn&apos;t live on this account yet.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-left text-sm">
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Reference</dt>
              <dd className="mt-1 font-mono font-medium">{submitted.reference}</dd>
            </div>
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Tax due</dt>
              <dd className="mt-1 font-mono font-medium">{formatCurrency(submitted.taxDue)}</dd>
            </div>
          </dl>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Self Assessment</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your annual Self Assessment return (SA100) — for sole traders and landlords not yet on Making Tax Digital.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-2xl p-5 md:p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5 text-teal" /> Tax year
            </h2>
            <Select value={taxYear} onValueChange={setTaxYear}>
              <SelectTrigger className="h-12 w-full sm:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TAX_YEARS.map((y) => (
                  <SelectItem key={y} value={y}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>

          <Card className="rounded-2xl p-5 md:p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold">Income and expenses</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Total income</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                  <Input inputMode="decimal" placeholder="0.00" value={totalIncome} onChange={(e) => setTotalIncome(e.target.value)} className="h-12 pl-7 font-mono" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Allowable expenses</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
                  <Input inputMode="decimal" placeholder="0.00" value={totalExpenses} onChange={(e) => setTotalExpenses(e.target.value)} className="h-12 pl-7 font-mono" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex items-start gap-3 rounded-lg border border-teal/20 bg-teal/5 p-4">
              <Checkbox id="declaration" checked={declared} onCheckedChange={(c) => setDeclared(!!c)} className="mt-0.5" />
              <label htmlFor="declaration" className="text-sm leading-relaxed">
                I declare that the information I have given on this form is true and complete to the best of my knowledge.
              </label>
            </div>
            {!hmrcLoading && <HmrcConnectionGate connection={connection ?? null} onDisconnected={refetchHmrc} />}
            <div className="flex justify-end">
              <Button
                disabled={!canSubmit || submitting}
                onClick={() => setConfirmOpen(true)}
                className="btn-sweep min-h-[52px] px-8 rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold gap-2 transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
              >
                <Send className="h-4 w-4" /> {submitting ? "Saving…" : "Save Self Assessment"}
              </Button>
            </div>
          </Card>
        </div>

        <Card className="rounded-2xl p-5 h-fit lg:sticky lg:top-20 space-y-4 shadow-sm">
          <h2 className="font-heading text-base font-semibold">Estimate</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Profit</span><span className="font-mono">{formatCurrency(profit)}</span></div>
            <Separator />
            <div className="flex justify-between text-base"><span className="font-medium">Tax due (20%)</span><span className="font-mono font-bold">{formatCurrency(taxDue)}</span></div>
          </div>
          <p className="text-xs text-muted-foreground">
            Rough estimate at the basic rate only. Doesn&apos;t account for personal allowance, higher/additional rate
            bands, or Class 2/4 NICs.
          </p>
        </Card>
      </div>

      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Save this Self Assessment?"
        description="This will record your Self Assessment. Direct submission to HMRC isn't live on this account yet."
        confirmLabel="Save Return"
        variant="gold"
        loading={submitting}
        onConfirm={handleSubmit}
      />

      <HmrcConnectModal
        open={!hmrcLoading && !isConnected && !connectModalDismissed}
        onSkip={() => setConnectModalDismissed(true)}
      />
    </div>
  );
}
