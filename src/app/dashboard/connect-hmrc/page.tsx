"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  RefreshCcw,
  Unlink,
  CheckCircle2,
  KeyRound,
  Eye,
  Fingerprint,
  Building2,
  UserCog,
  Search,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";

const steps = [
  {
    n: 1,
    title: "Click \"Connect to HMRC\"",
    desc: "You'll be taken securely to the official HMRC Government Gateway sign-in page.",
  },
  {
    n: 2,
    title: "Sign in with your Government Gateway details",
    desc: "Use the same User ID and password you use on the HMRC website.",
  },
  {
    n: 3,
    title: "Approve TaxCorn's access",
    desc: "HMRC will show exactly what we're asking to access, and you approve or deny it.",
  },
  {
    n: 4,
    title: "You're connected",
    desc: "You'll be redirected back here and can start filing straight away.",
  },
];

const connectOptions = [
  {
    id: "business",
    icon: Building2,
    title: "I'm connecting a business account",
    desc: "Sign in with your business Government Gateway ID to authorise VAT and Corporation Tax.",
  },
  {
    id: "agent",
    icon: UserCog,
    title: "I'm an agent connecting on behalf of a client",
    desc: "Use your agent services account to link a client's HMRC obligations.",
  },
];

function OnboardingModal({ onClose, onConnected }: { onClose: () => void; onConnected: () => void }) {
  const [step, setStep] = useState(0); // 0 = choose, 1 = vat lookup, 2 = success
  const [selected, setSelected] = useState<string | null>(null);
  const [vatNumber, setVatNumber] = useState("");
  const totalSteps = 3;

  function goNext() {
    if (step < 2) setStep((s) => s + 1);
  }

  function finish() {
    toast.success("HMRC account connected successfully.");
    onConnected();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        className="absolute inset-0 bg-[var(--navy)]/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-card shadow-2xl"
      >
        {/* progress bar */}
        <div className="flex gap-1.5 bg-navy-gradient px-6 pt-6 pb-5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full rounded-full bg-brand-gradient"
                initial={{ width: 0 }}
                animate={{ width: i <= step ? "100%" : "0%" }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          ))}
        </div>
        <div className="bg-navy-gradient px-6 pb-6 -mt-1">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="mb-3 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-brand"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
          ) : (
            <div className="mb-3 h-5" />
          )}
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="font-heading text-xl font-bold text-white sm:text-2xl">
                  How would you like to connect?
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  Choose the account type you&apos;ll use to authorise access.
                </p>
                <div className="mt-5 space-y-3">
                  {connectOptions.map((opt) => {
                    const active = selected === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setSelected(opt.id)}
                        className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-brand hover:-translate-y-0.5 ${
                          active
                            ? "border-[var(--teal)] bg-white/10 shadow-brand"
                            : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient shadow-brand">
                          <opt.icon className="h-5 w-5 text-white" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-white">{opt.title}</span>
                          <span className="mt-0.5 block text-xs text-white/60">{opt.desc}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <Button
                  disabled={!selected}
                  onClick={goNext}
                  className="mt-5 min-h-[48px] w-full gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105 disabled:opacity-40"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="font-heading text-xl font-bold text-white sm:text-2xl">
                  Enter your VAT number
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  We&apos;ll look this up with HMRC before you sign in to Government Gateway.
                </p>
                <div className="relative mt-6">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                  <Input
                    value={vatNumber}
                    onChange={(e) => setVatNumber(e.target.value)}
                    placeholder="GB123456789"
                    className="h-14 rounded-full border-white/15 bg-white/10 pl-11 text-base text-white placeholder:text-white/40 shadow-[0_0_0_0_rgba(20,184,166,0)] transition-shadow focus-visible:border-[var(--teal)] focus-visible:shadow-[0_0_0_4px_rgba(20,184,166,0.25)] focus-visible:ring-0"
                  />
                </div>
                <Button
                  disabled={vatNumber.trim().length < 8}
                  onClick={goNext}
                  className="mt-6 min-h-[48px] w-full gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105 disabled:opacity-40"
                >
                  <Lock className="h-4 w-4" /> Continue to HMRC
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center text-center py-2"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient shadow-brand"
                >
                  <CheckCircle2 className="h-10 w-10 text-white" />
                </motion.span>
                <h2 className="mt-5 font-heading text-xl font-bold text-white sm:text-2xl">
                  We found your business
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  VAT number {vatNumber || "GB123456789"} matched an active HMRC registration.
                </p>
                <div className="mt-5 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left text-sm text-white/80">
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">Business name</span>
                    <span className="font-medium text-white">Your Business Ltd</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-white/50">Status</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--forest)]/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                      Ready to connect
                    </span>
                  </div>
                </div>
                <Button
                  onClick={finish}
                  className="mt-6 min-h-[48px] w-full gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
                >
                  Go to your dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {step < 2 && (
            <button
              onClick={onClose}
              className="mt-4 block w-full text-center text-xs font-medium text-white/50 hover:text-white/80 transition-brand"
            >
              Skip for now → Dashboard
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function ConnectHMRCPage() {
  const [connected, setConnected] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  function handleDisconnect() {
    toast.success("HMRC account disconnected. You can reconnect at any time.");
    setConnected(false);
    setDisconnectOpen(false);
  }

  function handleRefresh() {
    toast.info("Connection refreshed. Your data is now up to date.");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
            Connect Your HMRC Account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Link your Government Gateway account to file directly with HMRC.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setConnected((c) => !c)}>
          Simulate {connected ? "Disconnect" : "Connect"} (demo)
        </Button>
      </div>

      {connected ? (
        <Card className="rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient shadow-brand">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </span>
            <div>
              <span className="inline-flex items-center rounded-full border border-[var(--forest)]/30 bg-[var(--forest)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--forest)]">
                Connected
              </span>
              <p className="mt-1 text-sm text-muted-foreground">Connected on 12 Jul 2026</p>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Government Gateway User ID</dt>
              <dd className="mt-1 font-mono">••••••3821</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Services authorised</dt>
              <dd className="mt-1">VAT · Income Tax (MTD)</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Last synced</dt>
              <dd className="mt-1">Today, 08:12</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Connection status</dt>
              <dd className="mt-1 text-[var(--forest)] font-medium">Active</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="min-h-[48px] gap-2 rounded-full"
              onClick={handleRefresh}
            >
              <RefreshCcw className="h-4 w-4" /> Refresh Connection
            </Button>
            <Button
              variant="outline"
              className="min-h-[48px] gap-2 rounded-full border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              onClick={() => setDisconnectOpen(true)}
            >
              <Unlink className="h-4 w-4" /> Disconnect HMRC Account
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card className="rounded-2xl p-6 shadow-sm">
            <h2 className="font-heading text-lg font-semibold mb-4">How it works</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {steps.map((s) => (
                <div key={s.n} className="flex gap-3 rounded-xl border border-border p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-gradient font-mono text-sm font-semibold text-white">
                    {s.n}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{s.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button
              className="mt-6 min-h-[48px] w-full sm:w-auto gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
              onClick={() => {
                // Once TaxCorn holds real HMRC OAuth credentials (see src/lib/hmrc/config.ts)
                // and NEXT_PUBLIC_HMRC_LIVE=true is set, this sends the user to HMRC's real
                // consent screen via /api/hmrc/oauth/authorize instead of the demo preview below.
                if (process.env.NEXT_PUBLIC_HMRC_LIVE === "true") {
                  window.location.href = "/api/hmrc/oauth/authorize";
                } else {
                  setModalOpen(true);
                }
              }}
            >
              <Lock className="h-4 w-4" /> Connect to HMRC
            </Button>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="rounded-2xl p-5 shadow-sm">
              <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--forest)]" /> What we can access
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Your VAT and Income Tax obligations</li>
                <li>• Ability to submit returns on your behalf</li>
                <li>• Your VAT registration and liability details</li>
              </ul>
            </Card>
            <Card className="rounded-2xl p-5 shadow-sm">
              <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-rose-600" /> What we cannot access
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Your Government Gateway password: never seen or stored</li>
                <li>• Other HMRC services you haven&apos;t authorised</li>
                <li>• Your bank account details</li>
              </ul>
            </Card>
          </div>

          <Card className="rounded-2xl p-5 shadow-sm">
            <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--navy)] dark:text-[var(--teal)]" /> Your security, explained simply
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 text-sm text-muted-foreground">
              <p>
                We never see or store your Government Gateway password. Authentication happens
                entirely on HMRC&apos;s own site, and you can revoke our access at any time from
                your HMRC account or from this page.
              </p>
              <div className="flex gap-2">
                <Fingerprint className="h-4 w-4 shrink-0 mt-0.5 text-[var(--navy)] dark:text-[var(--teal)]" />
                <p>
                  Every request we send to HMRC includes fraud-prevention headers: technical
                  details like your device type and browser, which HMRC requires to keep the
                  connection secure and detect suspicious activity. This is standard for all MTD
                  software and never includes anything personally identifying beyond what HMRC
                  itself requires.
                </p>
              </div>
            </div>
          </Card>
        </>
      )}

      <AnimatePresence>
        {modalOpen && (
          <OnboardingModal
            onClose={() => setModalOpen(false)}
            onConnected={() => {
              setConnected(true);
              setModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <ConfirmationModal
        open={disconnectOpen}
        onOpenChange={setDisconnectOpen}
        title="Disconnect your HMRC account?"
        description="You won't be able to submit VAT or Income Tax returns until you reconnect. Any draft returns will be saved. This does not affect your HMRC records."
        confirmLabel="Disconnect"
        variant="destructive"
        onConfirm={handleDisconnect}
      />
    </div>
  );
}
