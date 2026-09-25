"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Link2, ListChecks, FileCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function OnboardingChecklist({
  hmrcConnected,
  businessDetailsComplete,
  hasFiledOnce,
}: {
  hmrcConnected: boolean;
  businessDetailsComplete: boolean;
  hasFiledOnce: boolean;
}) {
  const steps = [
    {
      id: 1,
      title: "Connect your HMRC account",
      description: "Link your Government Gateway account so we can file on your behalf.",
      icon: Link2,
      cta: "Connect HMRC",
      href: "/dashboard/connect-hmrc",
      done: hmrcConnected,
    },
    {
      id: 2,
      title: "Add your business details",
      description: "Tell us your UTR, VAT number and company details so returns are pre-filled correctly.",
      icon: ListChecks,
      cta: "Add Details",
      href: "/dashboard/settings",
      done: businessDetailsComplete,
    },
    {
      id: 3,
      title: "File your first return",
      description: "Start a VAT, Income Tax, Self Assessment or Corporation Tax return.",
      icon: FileCheck,
      cta: "File Now",
      href: "/dashboard/vat",
      done: hasFiledOnce,
    },
  ];

  const completed = steps.filter((s) => s.done).length;
  const percent = Math.round((completed / steps.length) * 100);

  if (percent === 100) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-heading text-lg font-semibold">Get set up in 3 steps</h2>
        <span className="text-sm font-mono text-muted-foreground">{percent}% complete</span>
      </div>
      <Progress value={percent} className="h-2 mb-5 [&>div]:bg-brand-gradient" />
      <div className="space-y-3">
        {steps.map((step, i) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.3 }}
            className={cn(
              "flex items-center gap-4 rounded-xl border p-3.5 transition-brand hover:shadow-sm",
              step.done ? "border-[var(--forest)]/30 bg-[var(--forest)]/5" : "border-border"
            )}
          >
            {step.done ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--forest)]" />
            ) : (
              <Circle className="h-6 w-6 shrink-0 text-muted-foreground" />
            )}
            <step.icon className="h-5 w-5 shrink-0 text-[var(--navy)] hidden sm:block" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{step.title}</p>
              <p className="text-xs text-muted-foreground truncate">{step.description}</p>
            </div>
            <Button
              asChild
              size="sm"
              variant={step.done ? "outline" : "default"}
              className={cn(
                "min-h-[44px] shrink-0",
                !step.done && "bg-brand-gradient text-white shadow-brand hover:brightness-105 transition-brand hover:scale-[1.02]"
              )}
            >
              <Link href={step.href}>{step.done ? "View" : step.cta}</Link>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
