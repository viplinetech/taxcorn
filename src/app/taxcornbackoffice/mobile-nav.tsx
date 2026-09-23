"use client";

import { useState } from "react";
import { Menu, ShieldAlert } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { SidebarNav } from "./sidebar-nav";
import { SignOutButton } from "./sign-out-button";

export function MobileNav({ userLabel, role }: { userLabel: string; role: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex h-14 items-center justify-between border-b border-border bg-card px-4 md:hidden">
        <div className="flex items-center gap-2">
          <Logo size="sm" />
          <span className="rounded-md border border-[var(--cta)]/40 bg-[var(--cta)]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--cta)]">
            Staff
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex w-72 flex-col border-border bg-card p-0 text-foreground [&_button]:text-muted-foreground">
          <SheetTitle className="sr-only">Staff navigation</SheetTitle>
          <div className="flex h-14 items-center gap-2 border-b border-border px-6">
            <Logo size="sm" />
            <span className="rounded-md border border-[var(--cta)]/40 bg-[var(--cta)]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--cta)]">
              Staff
            </span>
          </div>
          <SidebarNav onNavigate={() => setOpen(false)} />
          <div className="border-t border-border px-4 py-4 text-xs text-muted-foreground">
            <p className="font-medium text-foreground/90">{userLabel}</p>
            <p className="mt-0.5 inline-flex items-center gap-1">
              <ShieldAlert className="h-3 w-3" /> {role}
            </p>
            <SignOutButton />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
