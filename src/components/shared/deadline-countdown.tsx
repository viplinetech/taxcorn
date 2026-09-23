"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { daysUntil, getUrgency, formatDate } from "@/lib/mock-data";

const urgencyStyles = {
  green: "bg-forest/10 text-forest border-forest/20",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  overdue: "bg-red-100 text-red-800 border-red-300 animate-pulse",
};

export function DeadlineCountdown({
  title,
  dueDate,
  href,
  compact = false,
}: {
  title: string;
  dueDate: string;
  href?: string;
  compact?: boolean;
}) {
  const t = useTranslations("deadlineCountdown");
  const days = daysUntil(dueDate);
  const urgency = getUrgency(days);
  const label =
    days < 0
      ? t("overdue", { count: Math.abs(days) })
      : days === 0
      ? t("dueToday")
      : t("remaining", { count: days });

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border p-4",
        urgencyStyles[urgency],
        compact && "p-3"
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <div className="mt-1 flex items-center gap-1.5 text-xs">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span className="font-mono">{label}</span>
          <span className="opacity-70">· {t("dueLabel", { date: formatDate(dueDate) })}</span>
        </div>
      </div>
      {href && (
        <Button
          asChild
          size="sm"
          className="min-h-[44px] shrink-0 rounded-full bg-navy-gradient text-white transition-brand hover:scale-[1.02]"
        >
          <Link href={href}>{t("startReturn")}</Link>
        </Button>
      )}
    </div>
  );
}
