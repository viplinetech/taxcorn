"use client";

import { CheckCircle2, HelpCircle, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function TaxBoxInput({
  boxNumber,
  label,
  helpText,
  value,
  onChange,
  readOnly = false,
  error,
}: {
  boxNumber: number;
  label: string;
  helpText: string;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  error?: string;
}) {
  const numeric = parseFloat(value);
  const isValid = value !== "" && !isNaN(numeric) && numeric >= 0 && !error;
  const hasError = !!error;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Label htmlFor={`box-${boxNumber}`} className="text-sm font-medium">
          Box {boxNumber}: {label}
        </Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              aria-label={`Help for Box ${boxNumber}`}
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs text-sm">{helpText}</TooltipContent>
        </Tooltip>
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          £
        </span>
        <Input
          id={`box-${boxNumber}`}
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange?.(e.target.value)}
          className={cn(
            "h-12 pl-7 pr-9 font-mono text-base",
            readOnly && "bg-muted cursor-not-allowed",
            hasError && "border-[#B91C1C] focus-visible:ring-[#B91C1C]",
            isValid && "border-[var(--forest)]"
          )}
        />
        {isValid && (
          <CheckCircle2 className="absolute right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--forest)]" />
        )}
        {hasError && (
          <AlertCircle className="absolute right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#B91C1C]" />
        )}
      </div>
      {hasError && <p className="text-xs text-[#B91C1C]">{error}</p>}
      {readOnly && <p className="text-xs text-muted-foreground">Automatically calculated</p>}
    </div>
  );
}
