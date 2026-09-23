"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Check, ChevronDown, Globe, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES } from "@/lib/locales";
import { setLocale } from "@/lib/set-locale";
import { cn } from "@/lib/utils";

export function LanguageSelector({
  variant = "auto",
  inverted = false,
  className,
}: {
  /** "auto" = flag-only below sm, flag+label at sm and up. "compact" always flag-only. "full" always flag+label. */
  variant?: "auto" | "compact" | "full";
  inverted?: boolean;
  className?: string;
}) {
  const activeCode = useLocale();
  const active = LOCALES.find((l) => l.code === activeCode) ?? LOCALES[0];
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function selectLocale(code: string) {
    setOpen(false);
    if (code === activeCode) return;
    startTransition(async () => {
      await setLocale(code);
      router.refresh();
    });
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Change language, current: ${active.label}`}
          disabled={isPending}
          className={cn(
            "inline-flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-full border px-2.5 text-sm font-medium transition-brand sm:px-3 disabled:opacity-60",
            inverted
              ? "border-white/15 text-white/85 hover:bg-white/10 hover:text-white"
              : "border-border text-foreground hover:bg-muted",
            className
          )}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <span
              className={cn("fi shrink-0 rounded-[3px] text-lg", `fi-${active.flagIcon}`)}
              aria-hidden="true"
            />
          )}
          <span
            className={cn(
              variant === "compact"
                ? "hidden"
                : variant === "full"
                  ? "inline"
                  : "hidden sm:inline"
            )}
          >
            {active.label}
          </span>
          <ChevronDown className="hidden h-3.5 w-3.5 opacity-60 sm:inline" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
        <DropdownMenuLabel className="flex items-center gap-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Globe className="h-3.5 w-3.5" />
          Select your language
        </DropdownMenuLabel>
        <div className="mt-1 grid grid-cols-2 gap-1">
          {LOCALES.map((l) => (
            <DropdownMenuItem
              key={l.code}
              onSelect={(e) => {
                e.preventDefault();
                selectLocale(l.code);
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm"
            >
              <span
                className={cn("fi shrink-0 rounded-[3px]", `fi-${l.flagIcon}`)}
                aria-hidden="true"
              />
              <span className="flex-1 truncate">{l.label}</span>
              {l.code === activeCode && (
                <Check className="h-3.5 w-3.5 shrink-0 text-teal" />
              )}
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
