import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  headline,
  subtext,
  ctaLabel,
  onCta,
  ctaHref,
  className,
}: {
  icon: LucideIcon;
  headline: string;
  subtext: string;
  ctaLabel?: string;
  onCta?: () => void;
  ctaHref?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-14",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal/10">
        <Icon className="h-7 w-7 text-teal" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-lg font-semibold text-foreground">{headline}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{subtext}</p>
      {ctaLabel && (
        <Button
          className="mt-5 min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02]"
          onClick={onCta}
          asChild={!!ctaHref}
        >
          {ctaHref ? <a href={ctaHref}>{ctaLabel}</a> : <span>{ctaLabel}</span>}
        </Button>
      )}
    </div>
  );
}
