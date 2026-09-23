"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Toggle dark mode"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-border bg-muted transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/60",
        isDark && "bg-navy-gradient border-transparent",
        className
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 translate-x-1 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-300 ease-out",
          isDark && "translate-x-7 bg-gradient-to-br from-teal to-emerald"
        )}
      >
        {mounted && isDark ? (
          <Moon className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        ) : (
          <Sun className="h-3.5 w-3.5 text-[#14B8A6]" strokeWidth={2.5} />
        )}
      </span>
    </button>
  );
}
