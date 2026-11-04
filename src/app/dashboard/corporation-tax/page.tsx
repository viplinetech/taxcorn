"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Upload,
  FileCheck2,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Info,
  Plus,
  Trash2,
  Calculator,
  FlaskConical,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCurrency } from "@/lib/format";
import { CompanySearchInput } from "@/components/shared/company-search-input";
import { computeCorporationTax } from "@/lib/corporation-tax-calc";
import { cn } from "@/lib/utils";

type StepId =
  | "setup"
  | "accounts-type"
  | "turnover"
  | "capital-allowances"
  | "other-income"
  | "gains"
  | "deductions"
  | "rd-relief"
  | "directors"
  | "summary"
  | "accounts"
  | "review";

const ALL_STEPS: { id: StepId; label: string }[] = [
  { id: "setup", label: "Setup" },
  { id: "accounts-type", label: "Accounts Type" },
  { id: "turnover", label: "Trading" },
  { id: "capital-allowances", label: "Allowances" },
  { id: "other-income", label: "Other Income" },
  { id: "gains", label: "Gains" },
  { id: "deductions", label: "Deductions" },
  { id: "rd-relief", label: "R&D Relief" },
  { id: "directors", label: "Directors" },
  { id: "summary", label: "Tax Summary" },
  { id: "accounts", label: "Balance Sheet" },
  { id: "review", label: "Submit" },
];

// A dormant company has no trading activity, so none of the tax-computation
// steps apply - it only needs company details, directors, and a nil declaration.
const DORMANT_STEPS: StepId[] = ["setup", "directors", "review"];

function stepsForScope(tradingStatus: string, claimsRd: boolean) {
  const base = tradingStatus === "DORMANT" ? ALL_STEPS.filter((s) => DORMANT_STEPS.includes(s.id)) : ALL_STEPS;
  // R&D relief is a step almost no small company needs - only shown once the user says they claim it.
  return claimsRd ? base : base.filter((s) => s.id !== "rd-relief");
}

// The 12 granular steps are grouped into a handful of stages for the top tab bar,
// so the wizard reads as "a few big stages" rather than a wall of pills, while
// each stage can still internally be several focused screens.
const STAGES: { label: string; steps: StepId[] }[] = [
  { label: "Setup", steps: ["setup", "accounts-type"] },
  { label: "Income & Expenses", steps: ["turnover", "capital-allowances", "other-income", "gains", "deductions", "rd-relief"] },
  { label: "Directors", steps: ["directors"] },
  { label: "Tax Summary", steps: ["summary"] },
  { label: "Balance Sheet", steps: ["accounts"] },
  { label: "Submit", steps: ["review"] },
];

const ACCOUNT_TYPES = [
  { id: "MICRO_ENTITY", icon: Building2, title: "Micro-entity", desc: "FRS 105 - smallest companies" },
  { id: "SMALL_COMPANY", icon: Building2, title: "Small company", desc: "FRS 102 Section 1A - larger companies" },
] as const;

const TRADING_STATUSES = [
  { id: "TRADING", title: "Trading", desc: "The company has traded and has income, expenses or both." },
  { id: "DORMANT", title: "Dormant", desc: "No trading activity in this period - a quick nil return." },
] as const;

function BoxBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex h-5 items-center rounded-md border border-border bg-muted px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
      Box {n}
    </span>
  );
}

function FieldLabel({ children, hint, box }: { children: React.ReactNode; hint?: string; box?: number }) {
  return (
    <Label className="flex items-center gap-1.5">
      {children}
      {box !== undefined && <BoxBadge n={box} />}
      {hint && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="More info">
              <Info className="h-3.5 w-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs text-sm">{hint}</TooltipContent>
        </Tooltip>
      )}
    </Label>
  );
}

function MoneyInput({
  value,
  onChange,
  placeholder = "0.00",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">£</span>
      <Input
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 pl-7 font-mono"
      />
    </div>
  );
}

function SummaryRow({ label, value, box, bold, negative }: { label: string; value: number; box?: number; bold?: boolean; negative?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between", bold && "font-medium")}>
      <span className={cn("flex items-center gap-1.5", !bold && "text-muted-foreground")}>
        {label} {box !== undefined && <BoxBadge n={box} />}
      </span>
      <span className={cn("font-mono", bold && "font-semibold")}>
        {negative && value > 0 ? "-" : ""}{formatCurrency(value)}
      </span>
    </div>
  );
}

function IxbrlUpload({
  label,
  fileName,
  onLoaded,
}: {
  label: string;
  fileName: string | null;
  onLoaded: (name: string, content: string) => void;
}) {
  async function handle(file: File | undefined) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`${label} must be under 5MB.`);
      return;
    }
    const content = await file.text();
    if (!content.includes("inlineXBRL")) {
      toast.error(`${file.name} doesn't look like an iXBRL file. Export it as iXBRL (XHTML) from your accounts software.`);
      return;
    }
    onLoaded(file.name, content);
    toast.success(`${label} attached.`);
  }

  return (
    <label className="flex min-h-[110px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border p-4 text-center transition-colors hover:border-teal">
      <Upload className="h-5 w-5 text-muted-foreground" />
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className="break-all text-xs text-muted-foreground">
        {fileName ? <span className="font-medium text-forest">{fileName}</span> : "Upload .html / .xhtml"}
      </span>
      <input type="file" accept=".html,.xhtml,.xml" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </label>
  );
}

export default function CorporationTaxPage() {
  const [step, setStep] = useState<StepId>("setup");
  const [tradingStatus, setTradingStatus] = useState<(typeof TRADING_STATUSES)[number]["id"]>("TRADING");
  const [accountsType, setAccountsType] = useState<(typeof ACCOUNT_TYPES)[number]["id"]>("MICRO_ENTITY");
  const [claimsRd, setClaimsRd] = useState(false);

  // Setup
  const [companyName, setCompanyName] = useState("");
  const [companyNumber, setCompanyNumber] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [periodFrom, setPeriodFrom] = useState("");
  const [periodTo, setPeriodTo] = useState("");
  const [isFirstReturn, setIsFirstReturn] = useState(false);

  // Turnover & Trading
  const [turnover, setTurnover] = useState("");
  const [tradingProfit, setTradingProfit] = useState("");
  const [lossesBroughtForward, setLossesBroughtForward] = useState("");

  // Capital allowances
  const [aiaAmount, setAiaAmount] = useState("");
  const [wdaMainPool, setWdaMainPool] = useState("");
  const [wdaSpecialRate, setWdaSpecialRate] = useState("");
  const [fyaAmount, setFyaAmount] = useState("");
  const [sbaAmount, setSbaAmount] = useState("");

  // Other income
  const [bankInterest, setBankInterest] = useState("");
  const [annualPayments, setAnnualPayments] = useState("");
  const [propertyIncome, setPropertyIncome] = useState("");
  const [nonExemptDividends, setNonExemptDividends] = useState("");
  const [nonTradingGainsIntangibles, setNonTradingGainsIntangibles] = useState("");
  const [otherIncome, setOtherIncome] = useState("");

  // Chargeable gains
  const [grossChargeableGains, setGrossChargeableGains] = useState("");
  const [allowableLosses, setAllowableLosses] = useState("");

  // Deductions & reliefs
  const [charitableDonations, setCharitableDonations] = useState("");
  const [managementExpenses, setManagementExpenses] = useState("");
  const [groupReliefClaimed, setGroupReliefClaimed] = useState("");
  const [lossCarryBack, setLossCarryBack] = useState("");
  const [associatedCompanies, setAssociatedCompanies] = useState("0");
  const [exemptDividends, setExemptDividends] = useState("");
  const [incomeTaxDeducted, setIncomeTaxDeducted] = useState("");

  // R&D
  const [rdEnhancedExpenditure, setRdEnhancedExpenditure] = useState("");
  const [rdTaxCredit, setRdTaxCredit] = useState("");

  // Directors
  const [directors, setDirectors] = useState<{ name: string; niNumber: string }[]>([{ name: "", niNumber: "" }]);

  // Accounts & review
  const [fileName, setFileName] = useState<string | null>(null);
  const [accountsIxbrl, setAccountsIxbrl] = useState<string | null>(null);
  const [computationsFileName, setComputationsFileName] = useState<string | null>(null);
  const [computationsIxbrl, setComputationsIxbrl] = useState<string | null>(null);
  const [assets, setAssets] = useState("");
  const [liabilities, setLiabilities] = useState("");
  const [declared, setDeclared] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // The Gateway User ID is just a username, safe to remember as a per-browser convenience so it
  // isn't retyped on every filing. The password is never remembered anywhere - CT600 filing has
  // no persistent HMRC connection (unlike VAT/Income Tax), so it's required fresh each submission.
  const [gatewayUserId, setGatewayUserId] = useState("");
  const [gatewayPassword, setGatewayPassword] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("taxcorn-ct600-gateway-id");
      if (saved) setGatewayUserId(saved);
    } catch {
      // localStorage can throw in private browsing - the field just starts empty.
    }
  }, []);
  const [submitted, setSubmitted] = useState<{
    filingId: string;
    status: "SAVED" | "PROCESSING" | "ACCEPTED" | "REJECTED";
    reference: string | null;
    errors: string[];
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ct600Price, setCt600Price] = useState<string | null>(null);
  const [pricingVisible, setPricingVisible] = useState(false);

  useEffect(() => {
    fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans?.ct600) setCt600Price(`£${Number(data.plans.ct600.price).toFixed(2)}`);
      })
      .catch(() => {});
    fetch("/api/site-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setPricingVisible(Boolean(data?.pricingVisible)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/account/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.profile) return;
        setCompanyName(data.profile.businessName ?? "");
        setCompanyNumber(data.profile.companyNumber ?? "");
        setUtrNumber(data.profile.utrNumber ?? "");
      })
      .catch(() => {});
  }, []);

  // --- Derived values ---
  const p = (v: string) => parseFloat(v) || 0;

  const totalCapitalAllowances = p(aiaAmount) + p(wdaMainPool) + p(wdaSpecialRate) + p(fyaAmount) + p(sbaAmount);
  const netTradingProfit = Math.max(0, p(tradingProfit) - p(lossesBroughtForward) - totalCapitalAllowances);
  const netChargeableGains = Math.max(0, p(grossChargeableGains) - p(allowableLosses));
  const totalOtherIncome = p(bankInterest) + p(annualPayments) + p(propertyIncome) + p(nonExemptDividends) + p(nonTradingGainsIntangibles) + p(otherIncome);
  const profitsBeforeDonations = netTradingProfit + totalOtherIncome + netChargeableGains;
  const totalDeductions = p(charitableDonations) + p(managementExpenses) + p(groupReliefClaimed) + p(lossCarryBack);
  const profitsChargeable = Math.max(0, profitsBeforeDonations - totalDeductions);

  const taxCalc = useMemo(
    () => computeCorporationTax(profitsChargeable, parseInt(associatedCompanies, 10) || 0, p(exemptDividends)),
    [profitsChargeable, associatedCompanies, exemptDividends]
  );

  const ctPayable = Math.max(0, taxCalc.taxDue - p(incomeTaxDeducted) - p(rdTaxCredit));
  const equity = p(assets) - p(liabilities);

  const STEPS = useMemo(() => stepsForScope(tradingStatus, claimsRd), [tradingStatus, claimsRd]);
  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const goNext = () => stepIndex < STEPS.length - 1 && setStep(STEPS[stepIndex + 1].id);
  const goBack = () => stepIndex > 0 && setStep(STEPS[stepIndex - 1].id);
  const visibleStages = useMemo(
    () => STAGES.map((st) => ({ ...st, steps: st.steps.filter((id) => STEPS.some((s) => s.id === id)) })).filter((st) => st.steps.length > 0),
    [STEPS]
  );
  const currentStage = visibleStages.find((st) => st.steps.includes(step));
  const currentStageStepLabel = STEPS.find((s) => s.id === step)?.label;
  const currentStagePos = currentStage ? currentStage.steps.indexOf(step) + 1 : 1;

  const hmrcCt600Live = process.env.NEXT_PUBLIC_HMRC_CT_LIVE === "true";
  const isDormant = tradingStatus === "DORMANT";
  const setupValid = companyName.trim() && utrNumber.trim() && periodFrom && periodTo;

  function addDirector() {
    setDirectors((prev) => [...prev, { name: "", niNumber: "" }]);
  }

  function removeDirector(i: number) {
    setDirectors((prev) => prev.filter((_, idx) => idx !== i));
  }

  function updateDirector(i: number, field: "name" | "niNumber", value: string) {
    setDirectors((prev) => prev.map((d, idx) => (idx === i ? { ...d, [field]: value } : d)));
  }

  async function startCt600Checkout() {
    const res = await fetch("/api/billing/ct600-checkout", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) {
      toast.error(data.error ?? "Couldn't start payment. Please try again.");
      return;
    }
    window.location.href = data.url;
  }

  async function handleSubmit() {
    if (directors.filter((d) => d.name.trim()).length === 0) {
      toast.error("At least one director is required.");
      return;
    }
    setSubmitting(true);
    if (gatewayUserId.trim()) {
      try {
        localStorage.setItem("taxcorn-ct600-gateway-id", gatewayUserId.trim());
      } catch {
        // Convenience only - failing to save it just means retyping it next time.
      }
    }
    const res = await fetch("/api/ct600/filings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filingScope: "HMRC_ONLY",
        tradingStatus,
        companyName,
        companyNumber,
        utr: utrNumber,
        accountingPeriodFrom: periodFrom,
        accountingPeriodTo: periodTo,
        isFirstReturn,
        accountsType,
        turnover: p(turnover),
        tradingProfit: p(tradingProfit),
        lossesBroughtForward: p(lossesBroughtForward),
        capitalAllowances: totalCapitalAllowances,
        aiaAmount: p(aiaAmount),
        wdaMainPool: p(wdaMainPool),
        wdaSpecialRate: p(wdaSpecialRate),
        fyaAmount: p(fyaAmount),
        sbaAmount: p(sbaAmount),
        bankInterest: p(bankInterest),
        annualPayments: p(annualPayments),
        propertyIncome: p(propertyIncome),
        nonExemptDividends: p(nonExemptDividends),
        nonTradingGainsIntangibles: p(nonTradingGainsIntangibles),
        otherIncome: p(otherIncome),
        grossChargeableGains: p(grossChargeableGains),
        allowableLosses: p(allowableLosses),
        charitableDonations: p(charitableDonations),
        managementExpenses: p(managementExpenses),
        rdEnhancedExpenditure: p(rdEnhancedExpenditure),
        rdTaxCredit: p(rdTaxCredit),
        lossCarryBack: p(lossCarryBack),
        groupReliefClaimed: p(groupReliefClaimed),
        exemptDividends: p(exemptDividends),
        incomeTaxDeducted: p(incomeTaxDeducted),
        associatedCompanies: parseInt(associatedCompanies, 10) || 0,
        totalAssets: p(assets),
        totalLiabilities: p(liabilities),
        directors: directors.filter((d) => d.name.trim()),
        accountsFileName: fileName || undefined,
        computationsFileName: computationsFileName || undefined,
        accountsIxbrl: accountsIxbrl || undefined,
        computationsIxbrl: computationsIxbrl || undefined,
        gatewayUserId: gatewayUserId || undefined,
        gatewayPassword: gatewayPassword || undefined,
      }),
    });
    // Never keep the password in memory longer than the single request that needed it.
    setGatewayPassword("");
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Could not save your CT600 return. Please try again.");
      return;
    }
    const data = await res.json();
    const sub = data.hmrcSubmission as { ok: boolean; errors?: { code: string; message: string }[] } | null;
    const paymentRequired = sub?.errors?.some((e) => e.code === "PAYMENT_REQUIRED");

    if (paymentRequired) {
      toast.error("Payment is required before this return can be sent to HMRC.", {
        action: { label: "Pay & Submit", onClick: () => startCt600Checkout() },
      });
      setSubmitted(null);
      return;
    }

    setSubmitted({
      filingId: data.filingId,
      status: !sub ? "SAVED" : sub.ok ? "PROCESSING" : "REJECTED",
      reference: data.reference,
      errors: sub?.errors?.map((e) => e.message) ?? [],
    });
    if (sub?.ok) toast.success("Sent to HMRC. Waiting for their response.");
    else if (sub?.errors?.length) toast.error("HMRC did not accept the submission.");
    else toast.success("Return saved. Nothing has been sent yet.");
  }

  useEffect(() => {
    if (submitted?.status !== "PROCESSING" || !submitted.filingId) return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/ct600/filings/${submitted.filingId}/status`).catch(() => null);
      if (!res?.ok) return;
      const data = await res.json();
      if (data.status === "ACCEPTED") {
        setSubmitted((s) => (s ? { ...s, status: "ACCEPTED", reference: data.reference } : s));
        toast.success("HMRC accepted your CT600.");
      } else if (data.status === "REJECTED") {
        setSubmitted((s) =>
          s ? { ...s, status: "REJECTED", errors: (data.errors ?? []).map((e: { message: string }) => e.message) } : s
        );
        toast.error("HMRC rejected the return.");
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, [submitted?.status, submitted?.filingId]);

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md rounded-2xl p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest/10">
            <CheckCircle2 className="h-9 w-9 text-forest" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">
            {{
              SAVED: "Return saved",
              PROCESSING: "Sent to HMRC",
              ACCEPTED: "Accepted by HMRC",
              REJECTED: "HMRC did not accept this return",
            }[submitted.status]}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {submitted.status === "PROCESSING" && "HMRC is processing your return. This page updates automatically."}
            {submitted.status === "ACCEPTED" && "Your Corporation Tax return has been accepted."}
            {submitted.status === "REJECTED" && "Nothing was filed. Fix the issues below and submit again."}
            {submitted.status === "SAVED" &&
              "Your return has been saved but nothing has been sent to HMRC yet. Filing opens once the live connection is enabled."}
          </p>
          {submitted.errors.length > 0 && (
            <ul className="mt-3 space-y-1 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-left text-sm text-destructive">
              {submitted.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
          {submitted.reference && (
            <div className="mt-4 rounded-lg border border-border p-3 text-left text-sm">
              <p className="text-xs text-muted-foreground">HMRC reference</p>
              <p className="font-mono font-medium">{submitted.reference}</p>
            </div>
          )}
          {!isDormant && (
            <div className="mt-3 rounded-lg border border-border p-3 text-left text-sm">
              <p className="text-xs text-muted-foreground">Corporation Tax payable</p>
              <p className="font-mono text-lg font-bold text-teal">{formatCurrency(ctPayable)}</p>
            </div>
          )}
          <Button
            className="mt-6 w-full min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand"
            onClick={() => window.location.reload()}
          >
            Back to Corporation Tax
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Prepare your CT600 return</h1>
          <p className="mt-1 text-sm text-muted-foreground">Complete all sections. We will guide you step by step.</p>
        </div>

        {/* Stage tabs - groups the granular steps into a handful of big stages */}
        <div className="space-y-2 border-b border-border pb-4">
          <div className="flex flex-wrap gap-1.5">
            {visibleStages.map((st) => {
              const active = st === currentStage;
              const lastStepIndex = STEPS.findIndex((s) => s.id === st.steps[st.steps.length - 1]);
              const done = lastStepIndex < stepIndex;
              return (
                <button
                  key={st.label}
                  onClick={() => setStep(st.steps[0])}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-brand",
                    active
                      ? "bg-teal text-white shadow-sm"
                      : done
                      ? "bg-teal/10 text-teal hover:bg-teal/20"
                      : "bg-muted text-muted-foreground hover:bg-muted/70"
                  )}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                  {st.label}
                </button>
              );
            })}
          </div>
          {currentStage && currentStage.steps.length > 1 && (
            <p className="text-xs text-muted-foreground">
              {currentStageStepLabel} - step {currentStagePos} of {currentStage.steps.length} in this section
            </p>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* STEP: SETUP */}
            {step === "setup" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="font-heading text-lg font-semibold">Trading status</h2>
                  <p className="mt-1 text-sm text-muted-foreground">This decides how many steps you need to complete.</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {TRADING_STATUSES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTradingStatus(t.id)}
                        className={cn(
                          "rounded-xl border p-4 text-left transition-brand",
                          tradingStatus === t.id ? "border-teal bg-teal/5 ring-1 ring-teal" : "border-border hover:border-teal/40"
                        )}
                      >
                        <p className="text-sm font-semibold text-foreground">{t.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-teal" /> Company details
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <CompanySearchInput
                      value={companyName}
                      onChange={setCompanyName}
                      onSelectCompany={async (c) => {
                        setCompanyName(c.title);
                        setCompanyNumber(c.companyNumber);
                        toast.success(`Filled from Companies House: ${c.title}`);
                        try {
                          const res = await fetch(`/api/companies-house/company/${c.companyNumber}`);
                          if (!res.ok) return;
                          const { company } = await res.json();
                          if (company.nextAccountsPeriodStart) setPeriodFrom(company.nextAccountsPeriodStart);
                          if (company.nextAccountsPeriodEnd) setPeriodTo(company.nextAccountsPeriodEnd);
                          setIsFirstReturn(!company.hasFiledAccountsBefore);
                          if (company.directors?.length) {
                            setDirectors(company.directors.map((d: { name: string }) => ({ name: d.name, niNumber: "" })));
                          }
                        } catch {
                          // Autofill is a convenience; the user can still complete these by hand.
                        }
                      }}
                    />
                    <div className="space-y-1.5">
                      <FieldLabel box={2}>Company registration number</FieldLabel>
                      <Input value={companyNumber} readOnly className="h-12 font-mono bg-muted/50" />
                    </div>
                    <div className="space-y-1.5">
                      <FieldLabel box={3} hint="Your 10-digit Corporation Tax Unique Taxpayer Reference.">
                        UTR (Corporation Tax reference)
                      </FieldLabel>
                      <Input value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} className="h-12 font-mono" />
                    </div>
                    <div className="space-y-1.5">
                      <FieldLabel>Accounting period</FieldLabel>
                      <div className="flex gap-2">
                        <Input type="date" value={periodFrom} onChange={(e) => setPeriodFrom(e.target.value)} className="h-12" />
                        <Input type="date" value={periodTo} onChange={(e) => setPeriodTo(e.target.value)} className="h-12" />
                      </div>
                    </div>
                  </div>
                  <label className="mt-4 flex items-center gap-2.5 text-sm">
                    <Checkbox checked={isFirstReturn} onCheckedChange={(c) => setIsFirstReturn(!!c)} />
                    This is the company&apos;s first Corporation Tax return
                  </label>
                  {tradingStatus === "TRADING" && (
                    <label className="mt-2 flex items-center gap-2.5 text-sm">
                      <Checkbox checked={claimsRd} onCheckedChange={(c) => setClaimsRd(!!c)} />
                      This company is claiming R&amp;D tax relief
                    </label>
                  )}
                </div>
              </Card>
            )}

            {/* STEP: ACCOUNTS TYPE */}
            {step === "accounts-type" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Type of accounts</h2>
                <p className="text-sm text-muted-foreground">The financial reporting framework your accounts follow.</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {ACCOUNT_TYPES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setAccountsType(t.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border p-4 text-left transition-brand",
                        accountsType === t.id ? "border-teal bg-teal/5 ring-1 ring-teal" : "border-border hover:border-teal/40"
                      )}
                    >
                      <t.icon className="h-6 w-6 text-teal shrink-0" />
                      <span>
                        <span className="block text-sm font-semibold text-foreground">{t.title}</span>
                        <span className="block text-xs text-muted-foreground">{t.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Most small companies use FRS 105 (micro-entity) if they meet the size limits: turnover under £632,000,
                  assets under £316,000, 10 or fewer employees.
                </p>
              </Card>
            )}

            {/* STEP: TURNOVER & TRADING */}
            {step === "turnover" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-teal" /> Turnover and trading profit
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={145} hint="Total revenue from trading activities for the period.">
                      Total turnover from trade
                    </FieldLabel>
                    <MoneyInput value={turnover} onChange={setTurnover} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={155} hint="Turnover less allowable trading expenses, before losses or capital allowances.">
                      Trading profit
                    </FieldLabel>
                    <MoneyInput value={tradingProfit} onChange={setTradingProfit} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <FieldLabel box={160} hint="Unused trading losses from previous accounting periods, to set against this period's trading profit.">
                      Trading losses brought forward
                    </FieldLabel>
                    <MoneyInput value={lossesBroughtForward} onChange={setLossesBroughtForward} />
                  </div>
                </div>
              </Card>
            )}

            {/* STEP: CAPITAL ALLOWANCES */}
            {step === "capital-allowances" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-teal" /> Capital allowances
                </h2>
                <p className="text-sm text-muted-foreground">
                  Tax relief on qualifying capital expenditure. Enter 0 for any category that does not apply.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={690} hint="Annual Investment Allowance: 100% first-year relief on qualifying plant and machinery, up to £1,000,000 per year.">
                      Annual Investment Allowance (AIA)
                    </FieldLabel>
                    <MoneyInput value={aiaAmount} onChange={setAiaAmount} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={710} hint="Writing-down allowance on the main pool at 18% reducing balance.">
                      WDA: main pool (18%)
                    </FieldLabel>
                    <MoneyInput value={wdaMainPool} onChange={setWdaMainPool} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={700} hint="Writing-down allowance on the special rate pool at 6% reducing balance. Includes long-life assets, integral features, thermal insulation.">
                      WDA: special rate pool (6%)
                    </FieldLabel>
                    <MoneyInput value={wdaSpecialRate} onChange={setWdaSpecialRate} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={730} hint="First-year allowances at 100% on qualifying expenditure such as zero-emission cars, electric charge points.">
                      First-year allowances (FYA)
                    </FieldLabel>
                    <MoneyInput value={fyaAmount} onChange={setFyaAmount} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <FieldLabel box={711} hint="Structures and buildings allowance: 3% straight-line on qualifying non-residential construction costs.">
                      Structures and buildings allowance (SBA)
                    </FieldLabel>
                    <MoneyInput value={sbaAmount} onChange={setSbaAmount} />
                  </div>
                </div>
                <div className="flex justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">Total capital allowances</span>
                  <span className="font-mono font-medium">{formatCurrency(totalCapitalAllowances)}</span>
                </div>
                <div className="flex justify-between rounded-lg bg-teal/10 px-4 py-2.5 text-sm font-semibold text-teal">
                  <span className="flex items-center gap-1.5">Net trading profit <BoxBadge n={165} /></span>
                  <span className="font-mono">{formatCurrency(netTradingProfit)}</span>
                </div>
              </Card>
            )}

            {/* STEP: OTHER INCOME */}
            {step === "other-income" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Other income</h2>
                <p className="text-sm text-muted-foreground">Non-trading income received by the company during this period.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={170} hint="Interest from bank/building society accounts and profits from non-trading loan relationships.">
                      Bank interest and loan relationship profits
                    </FieldLabel>
                    <MoneyInput value={bankInterest} onChange={setBankInterest} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={175} hint="Annual payments received that are not otherwise charged to Corporation Tax.">
                      Annual payments not otherwise charged
                    </FieldLabel>
                    <MoneyInput value={annualPayments} onChange={setAnnualPayments} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={190}>Income from UK land and property</FieldLabel>
                    <MoneyInput value={propertyIncome} onChange={setPropertyIncome} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={180} hint="Dividends from non-UK resident companies that are not exempt under the dividend exemption rules.">
                      Non-exempt dividends
                    </FieldLabel>
                    <MoneyInput value={nonExemptDividends} onChange={setNonExemptDividends} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={195} hint="Non-trading gains on intangible fixed assets (e.g. goodwill, patents, trademarks).">
                      Non-trading gains on intangible fixed assets
                    </FieldLabel>
                    <MoneyInput value={nonTradingGainsIntangibles} onChange={setNonTradingGainsIntangibles} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={205} hint="Any other taxable income not falling under any of the categories above.">
                      Other income
                    </FieldLabel>
                    <MoneyInput value={otherIncome} onChange={setOtherIncome} />
                  </div>
                </div>
                <div className="flex justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm">
                  <span className="text-muted-foreground">Total other income</span>
                  <span className="font-mono font-medium">{formatCurrency(totalOtherIncome)}</span>
                </div>
              </Card>
            )}

            {/* STEP: CHARGEABLE GAINS */}
            {step === "gains" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Chargeable gains</h2>
                <p className="text-sm text-muted-foreground">Gains and losses on the disposal of company assets.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={210} hint="Total chargeable gains before deducting any allowable losses.">
                      Gross chargeable gains
                    </FieldLabel>
                    <MoneyInput value={grossChargeableGains} onChange={setGrossChargeableGains} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={215} hint="Allowable capital losses including any losses brought forward from previous periods.">
                      Allowable losses (including brought forward)
                    </FieldLabel>
                    <MoneyInput value={allowableLosses} onChange={setAllowableLosses} />
                  </div>
                </div>
                <div className="flex justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">Net chargeable gains <BoxBadge n={220} /></span>
                  <span className="font-mono font-medium">{formatCurrency(netChargeableGains)}</span>
                </div>
              </Card>
            )}

            {/* STEP: DEDUCTIONS */}
            {step === "deductions" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-5">
                <h2 className="font-heading text-lg font-semibold">Deductions and reliefs</h2>
                <p className="text-sm text-muted-foreground">Items that reduce your taxable profit or change your tax rate.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={305} hint="Donations to UK charities under Gift Aid.">
                      Qualifying charitable donations
                    </FieldLabel>
                    <MoneyInput value={charitableDonations} onChange={setCharitableDonations} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={245} hint="Expenses of managing investments, if the company is an investment company.">
                      Management expenses
                    </FieldLabel>
                    <MoneyInput value={managementExpenses} onChange={setManagementExpenses} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={310} hint="Group relief surrendered to this company by another group member.">
                      Group relief claimed
                    </FieldLabel>
                    <MoneyInput value={groupReliefClaimed} onChange={setGroupReliefClaimed} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel hint="Trading losses carried back to an earlier accounting period.">
                      Loss carry-back
                    </FieldLabel>
                    <MoneyInput value={lossCarryBack} onChange={setLossCarryBack} />
                  </div>
                </div>
                <Separator />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={326} hint="Companies under common control share the small-profits and main-rate thresholds. Enter 0 if none.">
                      Number of associated companies
                    </FieldLabel>
                    <Input
                      inputMode="numeric"
                      value={associatedCompanies}
                      onChange={(e) => setAssociatedCompanies(e.target.value.replace(/\D/g, ""))}
                      className="h-12 font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={620} hint="Exempt ABGH dividends received from non-group companies. These do not increase your tax but affect the marginal relief calculation.">
                      Exempt dividends (for augmented profits)
                    </FieldLabel>
                    <MoneyInput value={exemptDividends} onChange={setExemptDividends} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <FieldLabel box={515} hint="Income tax deducted at source from the company's income (e.g. tax deducted from bank interest).">
                      Income tax deducted from gross income
                    </FieldLabel>
                    <MoneyInput value={incomeTaxDeducted} onChange={setIncomeTaxDeducted} />
                  </div>
                </div>
              </Card>
            )}

            {/* STEP: R&D RELIEF */}
            {step === "rd-relief" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-teal" /> R&D tax relief
                </h2>
                <p className="text-sm text-muted-foreground">
                  If your company has carried out qualifying research and development, you may claim enhanced expenditure
                  or an R&D tax credit under the merged scheme (from 1 April 2024).
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={660} hint="The enhanced amount of qualifying R&D expenditure (the additional deduction, not the base cost).">
                      R&D enhanced expenditure
                    </FieldLabel>
                    <MoneyInput value={rdEnhancedExpenditure} onChange={setRdEnhancedExpenditure} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel box={530} hint="Payable R&D tax credit. For loss-making companies, this is the amount repayable by HMRC.">
                      R&D tax credit
                    </FieldLabel>
                    <MoneyInput value={rdTaxCredit} onChange={setRdTaxCredit} />
                  </div>
                </div>
                <p className="flex items-start gap-1.5 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  Leave both fields at 0 if the company has not carried out R&D. Most small companies do not claim this relief.
                </p>
              </Card>
            )}

            {/* STEP: DIRECTORS */}
            {step === "directors" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <Users className="h-5 w-5 text-teal" /> Company directors
                </h2>
                <p className="text-sm text-muted-foreground">
                  At least one director is required. The director&apos;s name will appear on the accounts filed with Companies House.
                </p>
                <div className="space-y-3">
                  {directors.map((d, i) => (
                    <div key={i} className="flex gap-3 items-end">
                      <div className="flex-1 space-y-1.5">
                        <Label>Director name {i === 0 && <span className="text-destructive">*</span>}</Label>
                        <Input
                          value={d.name}
                          onChange={(e) => updateDirector(i, "name", e.target.value)}
                          placeholder="Full name"
                          className="h-12"
                        />
                      </div>
                      <div className="flex-1 space-y-1.5">
                        <Label>NI number (optional)</Label>
                        <Input
                          value={d.niNumber}
                          onChange={(e) => updateDirector(i, "niNumber", e.target.value)}
                          placeholder="e.g. AB123456C"
                          className="h-12 font-mono"
                        />
                      </div>
                      {directors.length > 1 && (
                        <Button variant="ghost" size="icon" onClick={() => removeDirector(i)} className="h-12 w-12 shrink-0 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Button variant="outline" onClick={addDirector} className="gap-2">
                  <Plus className="h-4 w-4" /> Add another director
                </Button>
              </Card>
            )}

            {/* STEP: TAX SUMMARY */}
            {step === "summary" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Tax summary</h2>
                <p className="text-sm text-muted-foreground">Full Corporation Tax computation based on the figures you entered.</p>
                <div className="space-y-2.5 text-sm">
                  <SummaryRow label="Net trading profit" value={netTradingProfit} box={165} />
                  <SummaryRow label="Other income" value={totalOtherIncome} />
                  <SummaryRow label="Net chargeable gains" value={netChargeableGains} box={220} />
                  <Separator />
                  <SummaryRow label="Profits before deductions" value={profitsBeforeDonations} box={300} bold />
                  {p(charitableDonations) > 0 && <SummaryRow label="Qualifying donations" value={p(charitableDonations)} box={305} negative />}
                  {p(managementExpenses) > 0 && <SummaryRow label="Management expenses" value={p(managementExpenses)} box={245} negative />}
                  {p(groupReliefClaimed) > 0 && <SummaryRow label="Group relief claimed" value={p(groupReliefClaimed)} box={310} negative />}
                  {p(lossCarryBack) > 0 && <SummaryRow label="Loss carry-back" value={p(lossCarryBack)} negative />}
                  <Separator />
                  <SummaryRow label="Profits chargeable to Corporation Tax" value={profitsChargeable} box={315} bold />
                  <Separator />
                  <SummaryRow label="Tax at main rate (25%)" value={taxCalc.taxAtMainRate} box={430} />
                  {taxCalc.marginalRelief > 0 && <SummaryRow label={taxCalc.band === "small" ? "Relief to small profits rate (19%)" : "Marginal relief"} value={taxCalc.marginalRelief} box={435} negative />}
                  <SummaryRow label="Corporation Tax chargeable" value={taxCalc.taxDue} box={440} bold />
                  {p(incomeTaxDeducted) > 0 && <SummaryRow label="Income tax deducted at source" value={p(incomeTaxDeducted)} box={515} negative />}
                  {p(rdTaxCredit) > 0 && <SummaryRow label="R&D tax credit" value={p(rdTaxCredit)} box={530} negative />}
                  <Separator />
                  <div className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-1.5 font-medium">Corporation Tax payable <BoxBadge n={525} /></span>
                    <span className="font-mono text-lg font-bold">{formatCurrency(ctPayable)}</span>
                  </div>
                </div>
                <p className="flex items-start gap-1.5 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  {taxCalc.band === "small" && "Profits are within the small profits rate band (19%)."}
                  {taxCalc.band === "marginal" && `Profits fall between the lower and upper thresholds (£${taxCalc.lowerLimit.toLocaleString("en-GB")} - £${taxCalc.upperLimit.toLocaleString("en-GB")}), so marginal relief applies.`}
                  {taxCalc.band === "main" && "Profits exceed the upper threshold, so the full 25% main rate applies."}
                  {taxCalc.band === "none" && "No Corporation Tax is due on a nil or negative chargeable profit."}
                </p>
              </Card>
            )}

            {/* STEP: ACCOUNTS (balance sheet + upload) */}
            {step === "accounts" && (
              <div className="space-y-6">
                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Balance sheet at the period end</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Total assets</Label>
                      <MoneyInput value={assets} onChange={setAssets} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Total liabilities</Label>
                      <MoneyInput value={liabilities} onChange={setLiabilities} />
                    </div>
                  </div>
                  <div className="flex justify-between rounded-lg bg-teal/10 px-4 py-2.5 text-sm font-semibold text-teal">
                    <span>Net assets / Equity</span>
                    <span className="font-mono">{formatCurrency(equity)}</span>
                  </div>
                </Card>

                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                    <Upload className="h-5 w-5 text-teal" /> iXBRL filing documents
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    HMRC requires your statutory accounts and your tax computation as iXBRL files. Your accountant or
                    accounts software can export them. Both are required to file with HMRC.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <IxbrlUpload
                      label="Statutory accounts"
                      fileName={fileName}
                      onLoaded={(name, content) => {
                        setFileName(name);
                        setAccountsIxbrl(content);
                      }}
                    />
                    <IxbrlUpload
                      label="Tax computation"
                      fileName={computationsFileName}
                      onLoaded={(name, content) => {
                        setComputationsFileName(name);
                        setComputationsIxbrl(content);
                      }}
                    />
                  </div>
                </Card>
              </div>
            )}

            {/* STEP: REVIEW & SUBMIT */}
            {step === "review" && (
              <div className="space-y-6">
                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Declaration</h2>
                  <div className="space-y-2 text-sm text-muted-foreground leading-relaxed">
                    <p>
                      For the year reported in these accounts, the company was entitled to exemption from audit
                      under section 477 of the Companies Act 2006 relating to small companies.
                    </p>
                    <p>The directors acknowledge their responsibilities for complying with the requirements of the Act.</p>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg border border-teal/20 bg-teal/5 p-4">
                    <Checkbox id="declaration" checked={declared} onCheckedChange={(c) => setDeclared(!!c)} className="mt-0.5" />
                    <label htmlFor="declaration" className="text-sm leading-relaxed">
                      I confirm the information given in this return is true and complete to the best of my
                      knowledge, and I am authorised to submit it on behalf of the company.
                    </label>
                  </div>
                </Card>

                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                        <Lock className="h-5 w-5 text-teal" /> HMRC Government Gateway credentials
                      </h2>
                      {!hmrcCt600Live && (
                        <span className="rounded-full bg-[var(--info)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--info)]">
                          Preview mode, not yet connected to HMRC
                        </span>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label>HMRC UTR</Label>
                        <Input value={utrNumber} readOnly className="h-12 font-mono bg-muted/50" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Government Gateway User ID</Label>
                        <Input
                          value={gatewayUserId}
                          onChange={(e) => setGatewayUserId(e.target.value)}
                          placeholder="Enter"
                          className="h-12"
                          autoComplete="username"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Government Gateway Password</Label>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            value={gatewayPassword}
                            onChange={(e) => setGatewayPassword(e.target.value)}
                            placeholder="Enter"
                            className="h-12 pr-10"
                            autoComplete="current-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-forest" />
                      Corporation Tax filing uses HMRC&apos;s Government Gateway directly, so these credentials are
                      required on every CT600 submission. They&apos;re sent over an encrypted connection and used only
                      to file this return - TaxCorn never stores your password, and it&apos;s cleared from this page
                      the moment the return is sent.
                    </p>
                  </Card>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button variant="outline" onClick={goBack} disabled={stepIndex === 0} className="min-h-[48px] gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {step !== "review" ? (
            <Button
              onClick={goNext}
              disabled={step === "setup" && !setupValid}
              className="min-h-[48px] gap-2 rounded-full bg-brand-gradient text-white shadow-brand disabled:opacity-50"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              disabled={!declared || submitting}
              onClick={handleSubmit}
              className="btn-sweep min-h-[52px] px-8 rounded-full bg-[var(--cta)] text-white shadow-sm text-base font-semibold gap-2 transition-brand hover:scale-[1.02] hover:bg-[color-mix(in_oklch,var(--cta),black_10%)] disabled:opacity-50"
            >
              <FileCheck2 className="h-4 w-4" />
              {submitting ? "Submitting..." : hmrcCt600Live ? "Submit CT600 to HMRC" : "Save CT600 Return"}
            </Button>
          )}
        </div>
      </div>

      {/* Live summary sidebar */}
      <Card className="h-fit rounded-2xl p-5 space-y-4 shadow-sm lg:sticky lg:top-20">
        <h2 className="font-heading text-base font-semibold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-forest" /> {isDormant ? "Dormant filing" : "Corporation Tax estimate"}
        </h2>
        {isDormant && (
          <p className="text-sm text-muted-foreground">
            A dormant company has no Corporation Tax to pay for this period. You only need to confirm your
            company details and directors, then submit a nil return.
          </p>
        )}
        {!isDormant && (
        <>
        <div className="rounded-xl bg-teal/10 p-4 text-center">
          <p className="text-xs text-muted-foreground">CT payable</p>
          <p className="mt-1 font-mono text-3xl font-bold text-teal">{formatCurrency(ctPayable)}</p>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Turnover</span><span className="font-mono">{formatCurrency(p(turnover))}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Net trading profit</span><span className="font-mono">{formatCurrency(netTradingProfit)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Other income + gains</span><span className="font-mono">{formatCurrency(totalOtherIncome + netChargeableGains)}</span></div>
          <Separator />
          <div className="flex justify-between font-medium"><span>Chargeable profit</span><span className="font-mono">{formatCurrency(profitsChargeable)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tax chargeable</span><span className="font-mono">{formatCurrency(taxCalc.taxDue)}</span></div>
          {(p(incomeTaxDeducted) > 0 || p(rdTaxCredit) > 0) && (
            <div className="flex justify-between"><span className="text-muted-foreground">Less: reliefs</span><span className="font-mono">-{formatCurrency(p(incomeTaxDeducted) + p(rdTaxCredit))}</span></div>
          )}
        </div>
        </>
        )}
        <p className="text-xs text-muted-foreground">
          Trading status: <span className="font-medium text-foreground">{TRADING_STATUSES.find((t) => t.id === tradingStatus)?.title}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {pricingVisible ? `${ct600Price ?? "£49.99"} + VAT per filing.` : "Filing fee to be confirmed before you submit."}
        </p>
      </Card>
    </div>
  );
}
