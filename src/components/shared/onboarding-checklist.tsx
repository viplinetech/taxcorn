"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Link2, ListChecks, FileCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  {
    id: 1,
    title: "Connect your HMRC account",
    description: "Link your Government Gateway account so we can file on your behalf.",
    icon: Link2,
    cta: "Connect HMRC",
    href: "/dashboard/connect-hmrc",
    done: false,
  },
  {
    id: 2,
    title: "Select your tax services",
    description: "Tell us which taxes you need to file: VAT, Income Tax, or Corporation Tax.",
    icon: ListChecks,
    cta: "Choose Services",
    href: "/dashboard/settings?tab=business",
    done: false,
  },
  {
    id: 3,
    title: "File your first return",
    description: "Once connected, we'll guide you through your first submission.",
    icon: FileCheck,
    cta: "Coming soon",
    href: null,
    done: false,
  },
];

export function OnboardingChecklist() {
  const completed = steps.filter((s) => s.done).length;
  const percent = Math.round((completed / steps.length) * 100);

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
            {step.href ? (
              <Button
                asChild
                size="sm"
                variant={step.done ? "outline" : "default"}
                className={cn(
                  "min-h-[44px] shrink-0",
                  !step.done && "bg-brand-gradient text-white shadow-brand hover:brightness-105 transition-brand hover:scale-[1.02]"
                )}
              >
                <Link href={step.href}>{step.cta}</Link>
              </Button>
            ) : (
              <span className="shrink-0 text-xs font-medium text-muted-foreground px-3">{step.cta}</span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
