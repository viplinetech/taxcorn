"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Receipt, FileText, ClipboardList, FolderClock, MoreHorizontal, Building2, CreditCard, Settings, LifeBuoy, X } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "VAT", href: "/dashboard/vat", icon: Receipt },
  { label: "Tax", href: "/dashboard/income-tax", icon: FileText },
  { label: "History", href: "/dashboard/history", icon: FolderClock },
];

const moreLinks = [
  { label: "Self Assessment", href: "/dashboard/self-assessment", icon: ClipboardList },
  { label: "Corporation Tax", href: "/dashboard/corporation-tax", icon: Building2 },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  const isMoreActive = moreLinks.some((l) => pathname?.startsWith(l.href));

  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-[var(--sidebar)] p-4 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-heading text-base font-semibold text-[var(--sidebar-foreground)]">More</span>
              <button
                aria-label="Close menu"
                onClick={() => setMoreOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--sidebar-foreground)]/70 hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {moreLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMoreOpen(false)}
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1.5 rounded-lg border border-white/10 text-[var(--sidebar-foreground)] hover:bg-white/5"
                >
                  <l.icon className="h-5 w-5" />
                  <span className="text-xs">{l.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex md:hidden border-t border-[var(--sidebar-border)] bg-[var(--sidebar)] px-1 pb-[env(safe-area-inset-bottom)]"
        aria-label="Mobile navigation"
      >
        {tabs.map((tab) => {
          const active = tab.href === "/dashboard" ? pathname === tab.href : pathname?.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-1 min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px]",
                active ? "text-[var(--teal)]" : "text-[var(--sidebar-foreground)]/70"
              )}
            >
              <tab.icon className="h-5 w-5" />
              {tab.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen(true)}
          className={cn(
            "flex flex-1 min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px]",
            isMoreActive ? "text-[var(--teal)]" : "text-[var(--sidebar-foreground)]/70"
          )}
        >
          <MoreHorizontal className="h-5 w-5" />
          More
        </button>
      </nav>
    </>
  );
}
