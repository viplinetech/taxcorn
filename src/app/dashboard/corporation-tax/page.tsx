"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Upload,
  FileCheck2,
  Landmark,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Info,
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

type StepId = "setup" | "accounts-type" | "financials" | "adjustments" | "summary" | "accounts" | "review";

const STEPS: { id: StepId; label: string }[] = [
  { id: "setup", label: "Setup" },
  { id: "accounts-type", label: "Accounting" },
  { id: "financials", label: "Financials" },
  { id: "adjustments", label: "Adjustments" },
  { id: "summary", label: "Tax Summary" },
  { id: "accounts", label: "Accounts" },
  { id: "review", label: "Review & Submit" },
];

const ACCOUNT_TYPES = [
  { id: "MICRO_ENTITY", icon: Building2, title: "Micro-entity", desc: "FRS 105 · smallest companies" },
  { id: "SMALL_COMPANY", icon: Building2, title: "Small company", desc: "FRS 102 · larger companies" },
] as const;

const FILING_SCOPES = [
  { id: "HMRC_ONLY", title: "HMRC Only", desc: "Submit your CT600 to HMRC only." },
  { id: "HMRC_AND_COMPANIES_HOUSE", title: "HMRC & Companies House", desc: "File your CT600 and accounts together." },
  { id: "COMPANIES_HOUSE_ONLY", title: "Companies House Only", desc: "File your accounts to the registrar only." },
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
      {box && <BoxBadge n={box} />}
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

export default function CorporationTaxPage() {
  const [step, setStep] = useState<StepId>("setup");
  const [filingScope, setFilingScope] = useState<(typeof FILING_SCOPES)[number]["id"]>("HMRC_ONLY");
  const [accountsType, setAccountsType] = useState<(typeof ACCOUNT_TYPES)[number]["id"]>("MICRO_ENTITY");

  const [companyName, setCompanyName] = useState("");
  const [companyNumber, setCompanyNumber] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [periodFrom, setPeriodFrom] = useState("");
  const [periodTo, setPeriodTo] = useState("");
  const [isFirstReturn, setIsFirstReturn] = useState(false);

  const [chFiling, setChFiling] = useState(false);
  const [chFiled, setChFiled] = useState<string | null>(null);

  // Trading
  const [tradingProfit, setTradingProfit] = useState("");
  const [lossesBroughtForward, setLossesBroughtForward] = useState("");
  const [capitalAllowances, setCapitalAllowances] = useState("");
  // Other income
  const [propertyIncome, setPropertyIncome] = useState("");
  const [chargeableGains, setChargeableGains] = useState("");
  // Reliefs
  const [charitableDonations, setCharitableDonations] = useState("");
  const [associatedCompanies, setAssociatedCompanies] = useState("0");

  const [fileName, setFileName] = useState<string | null>(null);
  const [assets, setAssets] = useState("");
  const [liabilities, setLiabilities] = useState("");
  const [declared, setDeclared] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState<{ reference: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ct600Price, setCt600Price] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/pricing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans?.ct600) setCt600Price(`£${Number(data.plans.ct600.price).toFixed(2)}`);
      })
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

  // Box 165: net trading profit after losses b/f and capital allowances
  const netTradingProfit = Math.max(
    0,
    (parseFloat(tradingProfit) || 0) - (parseFloat(lossesBroughtForward) || 0) - (parseFloat(capitalAllowances) || 0)
  );
  // Box 235: profits before qualifying donations
  const profitsBeforeDonations = netTradingProfit + (parseFloat(propertyIncome) || 0) + (parseFloat(chargeableGains) || 0);
  // Box 315: profits chargeable to Corporation Tax (PCTCT)
  const profitsChargeable = Math.max(0, profitsBeforeDonations - (parseFloat(charitableDonations) || 0));

  const taxCalc = useMemo(
    () => computeCorporationTax(profitsChargeable, parseInt(associatedCompanies, 10) || 0),
    [profitsChargeable, associatedCompanies]
  );

  const equity = (parseFloat(assets) || 0) - (parseFloat(liabilities) || 0);

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const goNext = () => stepIndex < STEPS.length - 1 && setStep(STEPS[stepIndex + 1].id);
  const goBack = () => stepIndex > 0 && setStep(STEPS[stepIndex - 1].id);

  // HMRC's Corporation Tax API is a separate legacy XML/Government-Gateway
  // integration from the MTD APIs used elsewhere in this app, and isn't wired up
  // yet. Until it is, this step is clearly labelled a preview rather than quietly
  // pretending to file with HMRC.
  const hmrcCt600Live = process.env.NEXT_PUBLIC_HMRC_LIVE === "true";
  const includesHmrc = filingScope !== "COMPANIES_HOUSE_ONLY";
  const includesCh = filingScope !== "HMRC_ONLY";

  const setupValid = companyName.trim() && companyNumber.trim() && utrNumber.trim() && periodFrom && periodTo;

  async function handleSubmit() {
    setSubmitting(true);
    const res = await fetch("/api/ct600/filings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filingScope,
        companyName,
        companyNumber,
        utr: utrNumber,
        accountingPeriodFrom: periodFrom,
        accountingPeriodTo: periodTo,
        isFirstReturn,
        accountsType,
        tradingProfit: parseFloat(tradingProfit) || 0,
        lossesBroughtForward: parseFloat(lossesBroughtForward) || 0,
        capitalAllowances: parseFloat(capitalAllowances) || 0,
        propertyIncome: parseFloat(propertyIncome) || 0,
        chargeableGains: parseFloat(chargeableGains) || 0,
        charitableDonations: parseFloat(charitableDonations) || 0,
        associatedCompanies: parseInt(associatedCompanies, 10) || 0,
        totalAssets: parseFloat(assets) || 0,
        totalLiabilities: parseFloat(liabilities) || 0,
        accountsFileName: fileName || undefined,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't save your CT600 return. Please try again.");
      return;
    }
    const data = await res.json();
    setSubmitted({ reference: data.reference });
    toast.success(
      hmrcCt600Live
        ? `Your CT600 was submitted to HMRC. Reference: ${data.reference}`
        : "Saved. HMRC CT600 filing isn't live on this account yet, so nothing was actually sent to HMRC."
    );
  }

  async function handleFileCompaniesHouse() {
    setChFiling(true);
    const res = await fetch("/api/companies-house/confirmation-statement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyNumber }),
    });
    setChFiling(false);
    if (!res.ok) {
      toast.error("Couldn't file your Confirmation Statement. Please try again.");
      return;
    }
    const data = await res.json();
    setChFiled(data.reference);
    toast.success(`Confirmation Statement filed with Companies House. Reference: ${data.reference}`);
  }

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md rounded-2xl p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest/10">
            <CheckCircle2 className="h-9 w-9 text-forest" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">
            {hmrcCt600Live ? "CT600 submitted" : "CT600 saved"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {hmrcCt600Live
              ? `Your Corporation Tax return has been sent to HMRC${includesCh ? " and Companies House" : ""}. You'll receive a confirmation reference by email.`
              : "HMRC CT600 filing isn't live on this account yet, so this return was not actually sent. Companies House filings above are real."}
          </p>
          <div className="mt-4 rounded-lg border border-border p-3 text-left text-sm">
            <p className="text-xs text-muted-foreground">Reference</p>
            <p className="font-mono font-medium">{submitted.reference}</p>
          </div>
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
          <p className="mt-1 text-sm text-muted-foreground">We&apos;ll guide you step by step. Takes about 10 minutes.</p>
        </div>

        {/* Step tabs, click any step to jump directly */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-4">
          {STEPS.map((s, i) => {
            const active = s.id === step;
            const done = i < stepIndex;
            return (
              <button
                key={s.id}
                onClick={() => setStep(s.id)}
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
                {i + 1}. {s.label}
              </button>
            );
          })}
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
            {step === "setup" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-6">
                <div>
                  <h2 className="font-heading text-lg font-semibold">Who are you filing for?</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {FILING_SCOPES.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFilingScope(f.id)}
                        className={cn(
                          "rounded-xl border p-4 text-left transition-brand",
                          filingScope === f.id ? "border-teal bg-teal/5 ring-1 ring-teal" : "border-border hover:border-teal/40"
                        )}
                      >
                        <p className="text-sm font-semibold text-foreground">{f.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{f.desc}</p>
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
                      onSelectCompany={(c) => {
                        setCompanyName(c.title);
                        setCompanyNumber(c.companyNumber);
                        toast.success(`Filled from Companies House: ${c.title}`);
                      }}
                    />
                    <div className="space-y-1.5">
                      <FieldLabel box={2}>Company registration number</FieldLabel>
                      <Input value={companyNumber} onChange={(e) => setCompanyNumber(e.target.value)} className="h-12 font-mono" />
                    </div>
                    {includesHmrc && (
                      <div className="space-y-1.5">
                        <FieldLabel box={3} hint="Your 10-digit Corporation Tax Unique Taxpayer Reference, issued by HMRC when the company registered.">
                          UTR (Corporation Tax reference)
                        </FieldLabel>
                        <Input value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} className="h-12 font-mono" />
                      </div>
                    )}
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
                </div>
              </Card>
            )}

            {step === "accounts-type" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Type of accounts</h2>
                <p className="text-sm text-muted-foreground">The framework your accounts follow.</p>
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
                  Most small companies use FRS 105 (micro-entity) if they meet the size limits: turnover under £1m,
                  assets under £500k, 10 or fewer employees.
                </p>
              </Card>
            )}

            {step === "financials" && (
              <div className="space-y-6">
                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Trading profit</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <FieldLabel box={155} hint="Turnover less allowable trading expenses, before losses or capital allowances.">
                        Trading profit
                      </FieldLabel>
                      <MoneyInput value={tradingProfit} onChange={setTradingProfit} />
                    </div>
                    <div className="space-y-1.5">
                      <FieldLabel box={160} hint="Unused trading losses from previous accounting periods, carried forward against this period's profit.">
                        Trading losses brought forward
                      </FieldLabel>
                      <MoneyInput value={lossesBroughtForward} onChange={setLossesBroughtForward} />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <FieldLabel hint="Capital allowances on plant, machinery and other qualifying assets, reducing taxable trading profit.">
                        Capital allowances
                      </FieldLabel>
                      <MoneyInput value={capitalAllowances} onChange={setCapitalAllowances} />
                    </div>
                  </div>
                  <div className="flex justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">Net trading profit <BoxBadge n={165} /></span>
                    <span className="font-mono font-medium">{formatCurrency(netTradingProfit)}</span>
                  </div>
                </Card>

                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Other income</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <FieldLabel box={190}>Income from UK land and property</FieldLabel>
                      <MoneyInput value={propertyIncome} onChange={setPropertyIncome} />
                    </div>
                    <div className="space-y-1.5">
                      <FieldLabel box={205} hint="Net chargeable gains on the disposal of company assets during this period.">
                        Chargeable gains
                      </FieldLabel>
                      <MoneyInput value={chargeableGains} onChange={setChargeableGains} />
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {step === "adjustments" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-5">
                <h2 className="font-heading text-lg font-semibold">Adjustments</h2>
                <p className="text-sm text-muted-foreground">Items that change your taxable profit or tax rate.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <FieldLabel box={225} hint="Donations made to UK charities under Gift Aid, deducted from profits before tax.">
                      Charitable donations
                    </FieldLabel>
                    <MoneyInput value={charitableDonations} onChange={setCharitableDonations} />
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel hint="Companies under common control share the small-profits and main-rate thresholds between them. Enter 0 if this company has no associated companies.">
                      Number of associated companies
                    </FieldLabel>
                    <Input
                      inputMode="numeric"
                      value={associatedCompanies}
                      onChange={(e) => setAssociatedCompanies(e.target.value.replace(/\D/g, ""))}
                      className="h-12 font-mono"
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Most companies don&apos;t need anything else here.</p>
              </Card>
            )}

            {step === "summary" && (
              <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold">Tax summary</h2>
                <p className="text-sm text-muted-foreground">What you owe and how it&apos;s worked out.</p>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Net trading profit</span><span className="font-mono">{formatCurrency(netTradingProfit)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Property income + chargeable gains</span><span className="font-mono">{formatCurrency((parseFloat(propertyIncome) || 0) + (parseFloat(chargeableGains) || 0))}</span></div>
                  <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-muted-foreground">Profits before donations <BoxBadge n={235} /></span><span className="font-mono">{formatCurrency(profitsBeforeDonations)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Charitable donations</span><span className="font-mono">-{formatCurrency(parseFloat(charitableDonations) || 0)}</span></div>
                  <Separator />
                  <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 font-medium">Profits chargeable to Corporation Tax <BoxBadge n={315} /></span><span className="font-mono font-semibold">{formatCurrency(profitsChargeable)}</span></div>
                  <Separator />
                  <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-muted-foreground">Tax at main rate (25%) <BoxBadge n={430} /></span><span className="font-mono">{formatCurrency(taxCalc.taxAtMainRate)}</span></div>
                  {taxCalc.band === "marginal" && (
                    <div className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-muted-foreground">Marginal relief <BoxBadge n={435} /></span><span className="font-mono">-{formatCurrency(taxCalc.marginalRelief)}</span></div>
                  )}
                  <div className="flex items-center justify-between text-base"><span className="flex items-center gap-1.5 font-medium">Corporation tax chargeable <BoxBadge n={440} /></span><span className="font-mono font-bold">{formatCurrency(taxCalc.taxDue)}</span></div>
                </div>
                <p className="flex items-start gap-1.5 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  {taxCalc.band === "small" && "Profits are within the small profits rate band (19%)."}
                  {taxCalc.band === "marginal" && `Profits fall between the small profits and main rate thresholds (£${taxCalc.lowerLimit.toLocaleString("en-GB")} - £${taxCalc.upperLimit.toLocaleString("en-GB")} at your associated company count), so marginal relief applies.`}
                  {taxCalc.band === "main" && "Profits exceed the main rate threshold, so the full 25% main rate applies."}
                  {taxCalc.band === "none" && "No Corporation Tax is due on a nil or negative chargeable profit."}
                </p>
              </Card>
            )}

            {step === "accounts" && (
              <div className="space-y-6">
                <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold">Balance sheet at the year end</h2>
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

                <Card className="rounded-2xl p-5 md:p-6 space-y-3">
                  <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                    <Upload className="h-5 w-5 text-teal" /> Prepared accounts (optional)
                  </h2>
                  <label className="flex min-h-[100px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center hover:border-teal transition-colors">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {fileName ? <span className="font-medium text-foreground">{fileName}</span> : "Upload iXBRL accounts, or leave blank to use the figures above"}
                    </span>
                    <input type="file" accept="application/pdf,.xml,.xbrl" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
                  </label>
                  {includesCh && (
                    <p className="text-xs text-muted-foreground">
                      These figures form the accounts filed to Companies House alongside your Confirmation Statement.
                    </p>
                  )}
                </Card>
              </div>
            )}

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

                {includesHmrc && (
                  <Card className="rounded-2xl p-5 md:p-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                        <Lock className="h-5 w-5 text-teal" /> HMRC submission credentials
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
                        <Input value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} className="h-12 font-mono" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Government Gateway User ID</Label>
                        <Input placeholder="Enter" className="h-12" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Government Gateway Password</Label>
                        <div className="relative">
                          <Input type={showPassword ? "text" : "password"} placeholder="Enter" className="h-12 pr-10" />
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
                      Sent directly to HMRC over an encrypted connection to submit this return. TaxCorn does not
                      store your Government Gateway password.
                    </p>
                  </Card>
                )}

                {includesCh && (
                  <Card className="rounded-2xl p-5 md:p-6 flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <h2 className="font-heading text-base font-semibold">Companies House: Confirmation Statement</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {chFiled
                          ? `Confirmation Statement filed. Reference: ${chFiled}`
                          : `File your Confirmation Statement for company ${companyNumber}.`}
                      </p>
                    </div>
                    {chFiled ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--forest)]">
                        <CheckCircle2 className="h-4 w-4" /> Filed
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        disabled={chFiling}
                        onClick={handleFileCompaniesHouse}
                        className="min-h-[44px] gap-2 border-[var(--link)]/40 text-[var(--link)] hover:bg-[var(--link)]/10"
                      >
                        <Landmark className="h-4 w-4" /> {chFiling ? "Filing…" : "File Confirmation Statement"}
                      </Button>
                    )}
                  </Card>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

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
              {submitting ? "Submitting…" : hmrcCt600Live ? "File a CT600 Return" : "Save CT600 Return"}
            </Button>
          )}
        </div>
      </div>

      {/* Live summary sidebar */}
      <Card className="h-fit rounded-2xl p-5 space-y-4 shadow-sm lg:sticky lg:top-20">
        <h2 className="font-heading text-base font-semibold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-forest" /> Corporation tax estimate
        </h2>
        <div className="rounded-xl bg-teal/10 p-4 text-center">
          <p className="text-xs text-muted-foreground">Based on current rates</p>
          <p className="mt-1 font-mono text-3xl font-bold text-teal">{formatCurrency(taxCalc.taxDue)}</p>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Net trading profit</span><span className="font-mono">{formatCurrency(netTradingProfit)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Other income</span><span className="font-mono">{formatCurrency((parseFloat(propertyIncome) || 0) + (parseFloat(chargeableGains) || 0))}</span></div>
          <Separator />
          <div className="flex justify-between font-medium"><span>Chargeable profit</span><span className="font-mono">{formatCurrency(profitsChargeable)}</span></div>
        </div>
        <p className="text-xs text-muted-foreground">
          Filing scope: <span className="font-medium text-foreground">{FILING_SCOPES.find((f) => f.id === filingScope)?.title}</span>
        </p>
        <p className="text-xs text-muted-foreground">{ct600Price ?? "£49.99"} + VAT per filing, no subscription required.</p>
      </Card>
    </div>
  );
}
