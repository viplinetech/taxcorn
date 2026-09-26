"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Lock } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export function HmrcConnectModal({
  open,
  onSkip,
  allowSkip = true,
}: {
  open: boolean;
  onSkip?: () => void;
  allowSkip?: boolean;
}) {
  function handleAuthorize() {
    window.location.href = "/api/hmrc/oauth/authorize";
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <motion.div
            className="absolute inset-0 bg-[var(--navy)]/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl sm:p-8"
          >
            <div className="flex flex-col items-center text-center">
              <Logo size="md" />
              <span className="mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient shadow-brand">
                <Lock className="h-6 w-6 text-white" />
              </span>
              <h2 className="mt-4 font-heading text-xl font-bold text-foreground">Connect to HMRC to file this return</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                You&apos;ll be taken directly to HMRC&apos;s own Government Gateway sign-in page. Your login never
                touches TaxCorn&apos;s servers - HMRC only sends us a permission token once you approve access, and
                you can revoke it at any time.
              </p>
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-3 text-left">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--forest)]" />
                <p className="text-xs text-muted-foreground">
                  We never see or store your Government Gateway password, and this is required by HMRC before any
                  return can be submitted on your behalf.
                </p>
              </div>
              <Button
                onClick={handleAuthorize}
                className="mt-6 min-h-[48px] w-full gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
              >
                <Lock className="h-4 w-4" /> Authorize Now
              </Button>
              {allowSkip && (
                <button
                  onClick={onSkip}
                  className="mt-3 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  I&apos;ll do it later
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
