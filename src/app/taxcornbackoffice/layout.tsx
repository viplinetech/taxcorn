import type { Metadata } from "next";
import { requireStaff } from "@/lib/require-staff";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ShieldAlert } from "lucide-react";
import { SignOutButton } from "./sign-out-button";
import { SidebarNav } from "./sidebar-nav";
import { MobileNav } from "./mobile-nav";

// Belt-and-braces on top of robots.txt: this actively tells any crawler that does
// reach the page (e.g. because the URL leaked in a link or referrer) not to index it,
// and not to follow links from it either.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default async function BackOfficeLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  const userLabel = session.user.name ?? session.user.email ?? "Staff";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <MobileNav userLabel={userLabel} role={session.user.role} />

      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center justify-between gap-2 border-b border-border px-4">
          <div className="flex items-center gap-2">
            <Logo size="sm" />
            <span className="rounded-md border border-[var(--cta)]/40 bg-[var(--cta)]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--cta)]">
              Staff
            </span>
          </div>
          <ThemeToggle />
        </div>
        <SidebarNav />
        <div className="border-t border-border px-4 py-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground/90">{userLabel}</p>
          <p className="mt-0.5 inline-flex items-center gap-1">
            <ShieldAlert className="h-3 w-3" /> {session.user.role}
          </p>
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-8">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
