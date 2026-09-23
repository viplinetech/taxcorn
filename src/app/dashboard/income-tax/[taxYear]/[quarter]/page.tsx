"use client";

import { use, useMemo, useState } from "react";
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
import { expenseCategories, incomeTaxQuarters, formatCurrency } from "@/lib/mock-data";

export default function QuarterlyUpdatePage({
  params,
}: {
  params: Promise<{ taxYear: string; quarter: string }>;
}) {
  const { taxYear, quarter } = use(params);
  const q = incomeTaxQuarters.find((x) => x.quarter.toLowerCase() === quarter.toLowerCase()) ?? incomeTaxQuarters[0];

  const [turnover, setTurnover] = useState("");
  const [otherIncome, setOtherIncome] = useState("");
  const [expenses, setExpenses] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const totalIncome = (parseFloat(turnover) || 0) + (parseFloat(otherIncome) || 0);
  const totalExpenses = useMemo(
    () => Object.values(expenses).reduce((sum, v) => sum + (parseFloat(v) || 0), 0),
    [expenses]
  );
  const profit = totalIncome - totalExpenses;

  function handleSubmit() {
    setConfirmOpen(false);
    setSubmitted(true);
    toast.success(`Quarterly update for ${q.quarter} ${taxYear} submitted to HMRC.`);
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Link href="/dashboard/income-tax" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to Income Tax
        </Link>
        <h1 className="mt-2 font-heading text-2xl md:text-3xl font-bold text-foreground">
          Quarterly Update: {q.quarter} {taxYear}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Period: {q.periodLabel}</p>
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

          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-xs text-muted-foreground">Draft auto-saves every 30 seconds</p>
            <Button
              disabled={submitted || totalIncome === 0}
              onClick={() => setConfirmOpen(true)}
              className="min-h-[52px] px-8 btn-sweep rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
            >
              {submitted ? "Submitted to HMRC" : "Submit Quarterly Update to HMRC"}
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
        title="Submit this quarterly update to HMRC?"
        description="Are you sure you want to submit this quarterly update to HMRC? This cannot be undone."
        confirmLabel="Submit to HMRC"
        variant="gold"
        onConfirm={handleSubmit}
      />
    </div>
  );
}
