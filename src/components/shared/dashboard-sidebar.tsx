"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  FileText,
  ClipboardList,
  Building2,
  FolderClock,
  CreditCard,
  Settings,
  LifeBuoy,
  MessageSquareQuote,
} from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "VAT Returns", href: "/dashboard/vat", icon: Receipt },
  { label: "Income Tax", href: "/dashboard/income-tax", icon: FileText },
  { label: "Self Assessment", href: "/dashboard/self-assessment", icon: ClipboardList },
  { label: "Corporation Tax", href: "/dashboard/corporation-tax", icon: Building2 },
  { label: "Filing History", href: "/dashboard/history", icon: FolderClock },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Feedback", href: "/dashboard/feedback", icon: MessageSquareQuote },
  { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = data?.notifications ?? [];
        setUnread(list.filter((n: { isRead: boolean }) => !n.isRead).length);
      });
  }, []);

  return (
    <aside className="hidden md:flex md:w-[76px] lg:w-64 shrink-0 flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
      <div className="flex h-16 items-center px-4 lg:px-6 border-b border-[var(--sidebar-border)]">
        <Logo size="sm" inverted />
      </div>
      <nav className="flex-1 space-y-1 px-2 lg:px-3 py-4" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
          const showBadge = item.label === "Dashboard" && unread > 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-md border-l-2 border-transparent px-3 py-2.5 text-sm font-medium transition-colors duration-200 min-h-[44px]",
                active
                  ? "border-l-[var(--teal)] bg-[var(--sidebar-accent)] text-[var(--sidebar-primary)] shadow-sm"
                  : "text-[var(--sidebar-foreground)]/80 hover:border-l-[var(--teal)]/50 hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)]"
              )}
            >
              <item.icon className={cn("h-5 w-5 shrink-0", active && "text-[var(--teal)]")} />
              <span className="hidden lg:inline truncate">{item.label}</span>
              {showBadge && (
                <span className="ml-auto hidden lg:inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gradient px-1.5 text-[11px] font-semibold text-white">
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
