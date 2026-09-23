import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENTS = {
  teal: { ring: "ring-[var(--teal)]/20", bg: "bg-[var(--teal)]/10", text: "text-[var(--teal)]" },
  link: { ring: "ring-[var(--link)]/20", bg: "bg-[var(--link)]/10", text: "text-[var(--link)]" },
  forest: { ring: "ring-[var(--forest)]/20", bg: "bg-[var(--forest)]/10", text: "text-[var(--forest)]" },
  coral: { ring: "ring-[var(--cta)]/20", bg: "bg-[var(--cta)]/10", text: "text-[var(--cta)]" },
  red: { ring: "ring-destructive/25", bg: "bg-destructive/10", text: "text-destructive" },
} as const;

export function StatCard({
  icon: Icon,
  label,
  value,
  accent = "teal",
  trend,
  alert = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  accent?: keyof typeof ACCENTS;
  trend?: { value: number; label: string };
  alert?: boolean;
}) {
  const a = ACCENTS[alert ? "red" : accent];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-5 transition-all hover:-translate-y-0.5",
        alert ? "border-destructive/30 bg-destructive/[0.04]" : "border-border bg-card hover:bg-accent/40"
      )}
    >
      <div
        className={cn("pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-80", a.bg)}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl ring-1", a.bg, a.ring)}>
          <Icon className={cn("h-5 w-5", a.text)} />
        </div>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
              trend.value >= 0 ? "bg-[var(--forest)]/10 text-[var(--forest)]" : "bg-destructive/10 text-destructive"
            )}
          >
            {trend.value >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      <p className="relative mt-4 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      <p className="relative mt-1 text-sm text-muted-foreground">{label}</p>
      {trend && <p className="relative mt-2 text-xs text-muted-foreground/70">{trend.label}</p>}
    </div>
  );
}
