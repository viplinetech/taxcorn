"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  PartyPopper,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { TaxBoxInput } from "@/components/shared/tax-box-input";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { HmrcConnectModal } from "@/components/shared/hmrc-connect-modal";
import { HmrcConnectionGate } from "@/components/shared/hmrc-connection-gate";
import { useHmrcConnection } from "@/lib/use-hmrc-connection";
import { formatCurrency, formatDate } from "@/lib/format";
import { toast } from "sonner";

type Step = "figures" | "review" | "success";

const boxDefs = [
  { n: 1, key: "box1", label: "VAT charged on your sales", help: "The total VAT you charged customers this period.", calc: false },
  { n: 2, key: "box2", label: "VAT on goods brought into Northern Ireland from the EU", help: "Only applies if you move goods into Northern Ireland from an EU member state. Enter 0.00 if this doesn't apply to you.", calc: false },
  { n: 3, key: "box3", label: "Total VAT due", help: "Automatically calculated: Box 1 + Box 2.", calc: true },
  { n: 4, key: "box4", label: "VAT you can reclaim on purchases", help: "The total VAT on business purchases this period.", calc: false },
  { n: 5, key: "box5", label: "VAT to pay or reclaim", help: "Automatically calculated: Box 3 − Box 4. If negative, HMRC owes you a refund.", calc: true },
  { n: 6, key: "box6", label: "Total sales excluding VAT", help: "Your total sales and other outputs, excluding VAT.", calc: false },
  { n: 7, key: "box7", label: "Total purchases excluding VAT", help: "Your total purchases and other inputs, excluding VAT.", calc: false },
  { n: 8, key: "box8", label: "Goods supplied from Northern Ireland to the EU", help: "Only applies if you supply goods from Northern Ireland to an EU member state. Enter 0.00 if this doesn't apply to you.", calc: false },
  { n: 9, key: "box9", label: "Goods acquired from the EU into Northern Ireland", help: "Only applies if you acquire goods from an EU member state into Northern Ireland. Enter 0.00 if this doesn't apply to you.", calc: false },
] as const;

type Obligation = { periodKey: string; periodFrom: string; periodTo: string; dueDate: string };

function periodLabel(o: Obligation) {
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return `${fmt(o.periodFrom)} – ${fmt(o.periodTo)}`;
}

export default function VATReturnFormPage({
  params,
}: {
  params: Promise<{ periodKey: string }>;
}) {
  const { periodKey } = use(params);
  const [obligation, setObligation] = useState<Obligation | null | undefined>(undefined);
  const { connection, isConnected, loading: hmrcLoading, refetch: refetchHmrc } = useHmrcConnection();
  const [connectModalDismissed, setConnectModalDismissed] = useState(false);

  useEffect(() => {
    fetch(`/api/vat/obligations/${periodKey}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setObligation(data?.obligation ?? null));
  }, [periodKey]);

  const [step, setStep] = useState<Step>("figures");
  const [values, setValues] = useState<Record<string, string>>({
    box1: "", box2: "", box4: "", box6: "", box7: "", box8: "", box9: "",
  });
  const [declared, setDeclared] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [hmrcLive, setHmrcLive] = useState(false);

  const box3 = useMemo(() => {
    const b1 = parseFloat(values.box1) || 0;
    const b2 = parseFloat(values.box2) || 0;
    return (b1 + b2).toFixed(2);
  }, [values.box1, values.box2]);

  const box5 = useMemo(() => {
    const b3 = parseFloat(box3) || 0;
    const b4 = parseFloat(values.box4) || 0;
    return (b3 - b4).toFixed(2);
  }, [box3, values.box4]);

  const allValues = { ...values, box3, box5 };

  function update(key: string, val: string) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  const requiredFilled = ["box1", "box4", "box6", "box7"].every((k) => values[k] !== "" && !isNaN(parseFloat(values[k])));

  async function handleSubmit() {
    setSubmitting(true);
    setConfirmOpen(false);
    const res = await fetch("/api/vat/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        periodKey,
        box1: parseFloat(values.box1) || 0,
        box2: parseFloat(values.box2) || 0,
        box4: parseFloat(values.box4) || 0,
        box6: parseFloat(values.box6) || 0,
        box7: parseFloat(values.box7) || 0,
        box8: parseFloat(values.box8) || 0,
        box9: parseFloat(values.box9) || 0,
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
      toast.error(body.error ?? "Couldn't submit your VAT return. Please try again.");
      return;
    }
    const data = await res.json();
    setReference(data.reference);
    setHmrcLive(!!data.hmrcLive);
    setStep("success");
    toast.success(
      data.hmrcLive
        ? `VAT return for ${obligation ? periodLabel(obligation) : periodKey} submitted to HMRC. Reference: ${data.reference}`
        : `VAT return for ${obligation ? periodLabel(obligation) : periodKey} saved. Reference: ${data.reference}`
    );
  }

  if (obligation === undefined) {
    return <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }

  if (obligation === null) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <p className="text-sm text-muted-foreground">This VAT period isn&apos;t available on your account.</p>
        <Button asChild variant="outline">
          <Link href="/dashboard/vat">Back to VAT Returns</Link>
        </Button>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-lg"
        >
          {/* tasteful confetti */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ y: -20, opacity: 0, x: (i % 6) * 60 - 150 }}
                animate={{ y: 260, opacity: [0, 1, 0] }}
                transition={{ duration: 1.6, delay: i * 0.04, ease: "easeIn" }}
                className="absolute left-1/2 top-0 h-2 w-2 rounded-sm"
                style={{ background: i % 2 === 0 ? "var(--teal)" : "var(--forest)" }}
              />
            ))}
          </div>

          <Card className="rounded-2xl p-8 text-center relative shadow-lg">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.15 }}
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--forest)]/10"
            >
              <CheckCircle2 className="h-9 w-9 text-[var(--forest)]" />
            </motion.div>
            <PartyPopper className="mx-auto mb-2 h-5 w-5 text-[var(--teal)]" />
            <h1 className="font-heading text-2xl font-bold text-foreground">{hmrcLive ? "Submitted to HMRC" : "Return saved"}</h1>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {hmrcLive ? (
                <>Your VAT return for <strong>{periodLabel(obligation)}</strong> has been submitted to HMRC. Their reference is below.</>
              ) : (
                <>Your VAT return for <strong>{periodLabel(obligation)}</strong> has been recorded. Direct HMRC MTD
                submission isn&apos;t live on this account yet - an internal reference has been saved below.</>
              )}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-3 text-left text-sm">
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Reference</dt>
                <dd className="mt-1 font-mono font-medium">{reference}</dd>
              </div>
              <div className="rounded-lg border border-border p-3">
                <dt className="text-xs text-muted-foreground">Date Submitted</dt>
                <dd className="mt-1 font-mono font-medium">{formatDate(new Date().toISOString())}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="min-h-[48px] flex-1 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
              >
                <Link href="/dashboard/vat">Back to VAT Returns</Link>
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <Link href="/dashboard/vat" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to VAT Returns
        </Link>
        <h1 className="mt-2 font-heading text-2xl md:text-3xl font-bold text-foreground">
          VAT Return: {periodLabel(obligation)}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Period: {formatDate(obligation.periodFrom)} – {formatDate(obligation.periodTo)} · Due{" "}
          {formatDate(obligation.dueDate)}
        </p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2 text-sm">
        {(["figures", "review"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                step === s
                  ? "bg-[var(--navy)] text-white"
                  : (s === "figures" && step === "review")
                  ? "bg-[var(--forest)] text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {s === "figures" && step === "review" ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </span>
            <span className={step === s ? "font-medium text-foreground" : "text-muted-foreground"}>
              {s === "figures" ? "Enter Figures" : "Review"}
            </span>
            {i === 0 && <Separator orientation="vertical" className="h-4 mx-2" />}
          </div>
        ))}
        <Separator orientation="vertical" className="h-4 mx-2" />
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-semibold">3</span>
          Submit
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {step === "figures" ? (
            <Card className="rounded-2xl p-5 md:p-6 shadow-sm">
              <div className="grid gap-6 sm:grid-cols-2">
                {boxDefs.map((b) => (
                  <TaxBoxInput
                    key={b.key}
                    boxNumber={b.n}
                    label={b.label}
                    helpText={b.help}
                    value={b.calc ? (b.key === "box3" ? box3 : box5) : values[b.key]}
                    onChange={b.calc ? undefined : (v) => update(b.key, v)}
                    readOnly={b.calc}
                  />
                ))}
              </div>
              <div className="mt-6 flex items-center justify-end flex-wrap gap-3">
                <Button
                  disabled={!requiredFilled}
                  onClick={() => setStep("review")}
                  className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105 disabled:opacity-50"
                >
                  Continue to Review
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="rounded-2xl p-5 md:p-6 space-y-5 shadow-sm">
              <h2 className="font-heading text-lg font-semibold">Review your figures</h2>
              <div className="divide-y divide-border rounded-lg border border-border">
                {boxDefs.map((b) => (
                  <div key={b.key} className="flex items-center justify-between px-4 py-3 text-sm">
                    <span className="text-muted-foreground">Box {b.n}: {b.label}</span>
                    <span className="font-mono font-medium">
                      {formatCurrency(parseFloat(allValues[b.key as keyof typeof allValues]) || 0)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-[var(--navy)]/15 bg-[var(--navy)]/5 p-4">
                <Checkbox id="declaration" checked={declared} onCheckedChange={(c) => setDeclared(!!c)} className="mt-0.5" />
                <label htmlFor="declaration" className="text-sm leading-relaxed">
                  I declare that the information I have given on this form is true and complete to the best of my
                  knowledge. I understand that submitting a false declaration to HMRC is a criminal offence.
                </label>
              </div>

              {!hmrcLoading && <HmrcConnectionGate connection={connection ?? null} onDisconnected={refetchHmrc} />}

              <div className="flex items-center justify-between flex-wrap gap-3">
                <Button variant="outline" className="min-h-[48px]" onClick={() => setStep("figures")}>
                  Back to Figures
                </Button>
                <Button
                  disabled={!declared || !isConnected}
                  onClick={() => setConfirmOpen(true)}
                  className="min-h-[52px] px-8 btn-sweep rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
                >
                  Save VAT Return
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Running summary panel */}
        <Card className="rounded-2xl p-5 h-fit lg:sticky lg:top-20 space-y-4 shadow-sm">
          <h2 className="font-heading text-base font-semibold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[var(--forest)]" /> Running Summary
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total VAT due (Box 3)</span>
              <span className="font-mono font-medium">{formatCurrency(parseFloat(box3) || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reclaimable (Box 4)</span>
              <span className="font-mono font-medium">{formatCurrency(parseFloat(values.box4) || 0)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base">
              <span className="font-medium">
                {parseFloat(box5) >= 0 ? "You owe HMRC (Box 5)" : "HMRC owes you (Box 5)"}
              </span>
              <span className={`font-mono font-bold ${parseFloat(box5) >= 0 ? "text-[var(--navy)]" : "text-[var(--forest)]"}`}>
                {formatCurrency(Math.abs(parseFloat(box5) || 0))}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            {process.env.NEXT_PUBLIC_HMRC_LIVE === "true"
              ? "This will be submitted directly to HMRC."
              : "Direct HMRC MTD submission isn't live on this account yet."}
          </p>
        </Card>
      </div>

      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={process.env.NEXT_PUBLIC_HMRC_LIVE === "true" ? "Submit this VAT return to HMRC?" : "Save this VAT return?"}
        description={
          process.env.NEXT_PUBLIC_HMRC_LIVE === "true"
            ? "This will be submitted directly to HMRC."
            : "This will record your VAT return. Direct submission to HMRC isn't live on this account yet."
        }
        confirmLabel={process.env.NEXT_PUBLIC_HMRC_LIVE === "true" ? "Submit to HMRC" : "Save Return"}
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
