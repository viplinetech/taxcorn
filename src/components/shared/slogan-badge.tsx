"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function SloganBadge({ className }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-teal/30 bg-teal/10 px-4 py-1.5 text-sm font-medium text-navy dark:text-white",
        className
      )}
    >
      {t("slogan")}
    </span>
  );
}
