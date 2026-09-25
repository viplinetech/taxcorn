"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Link2, ListChecks, FileCheck, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Logo } from "@/components/shared/logo";

const steps = [
  { n: 1, title: "Connect your HMRC account", icon: Link2, cta: "Start →", href: "/dashboard/connect-hmrc" },
  { n: 2, title: "Choose your tax services", icon: ListChecks, cta: "Choose →", href: "/dashboard/settings" },
  { n: 3, title: "File your first return", icon: FileCheck, cta: "Start →", href: "/dashboard/vat" },
];

export default function OnboardingWelcomePage() {
  const { data: session } = useSession();
  const firstName = (session?.user?.name ?? session?.user?.email ?? "there").split(" ")[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-gradient flex items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[var(--teal)]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-[var(--emerald)]/15 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-lg rounded-2xl bg-card p-8 md:p-10 shadow-2xl"
      >
        <div className="text-center">
          <Logo size="lg" className="items-center" />
          <h1 className="mt-6 font-heading text-2xl md:text-3xl font-bold text-foreground">
            Welcome, {firstName}!
          </h1>
          <p className="mt-2 text-sm md:text-base text-muted-foreground">
            File your UK taxes in minutes. Let&apos;s get you set up.
          </p>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
            <span>Onboarding progress</span>
            <span className="font-mono">0% complete</span>
          </div>
          <Progress value={0} className="h-2 [&>div]:bg-brand-gradient" />
        </div>

        <div className="mt-6 space-y-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.3 }}
              className="flex items-center gap-4 rounded-xl border border-border p-4 transition-brand hover:shadow-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient font-mono text-sm font-semibold text-white shadow-brand">
                {s.n}
              </span>
              <s.icon className="h-5 w-5 shrink-0 text-[var(--teal)]" />
              <span className="flex-1 text-sm font-medium">{s.title}</span>
              {s.href ? (
                <Link href={s.href} className="shrink-0 text-sm font-medium text-[var(--teal)] hover:underline">
                  {s.cta}
                </Link>
              ) : (
                <span className="shrink-0 text-xs text-muted-foreground">{s.cta}</span>
              )}
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-[var(--teal)]"
          >
            Go to Dashboard <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
