"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Bell, Search, User, CreditCard, LifeBuoy, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSelector } from "@/components/shared/language-selector";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/shared/logo";

export function DashboardHeader() {
  const { data: session } = useSession();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = data?.notifications ?? [];
        setUnread(list.filter((n: { isRead: boolean }) => !n.isRead).length);
      });
  }, []);
  const displayName = session?.user?.name || session?.user?.email || "Account";
  const displayEmail = session?.user?.email ?? "";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/95 backdrop-blur px-4 lg:px-6">
      <div className="md:hidden">
        <Logo size="sm" />
      </div>
      <div className="hidden md:flex flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search filings, obligations, articles…"
            className="h-10 pl-9"
            aria-label="Search"
          />
        </div>
      </div>
      <div className="flex-1 md:hidden" />
      <div className="flex items-center gap-2 ml-auto">
        <LanguageSelector />
        <ThemeToggle />
        <Link
          href="/dashboard/notifications"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative flex h-11 w-11 items-center justify-center rounded-full transition-brand hover:bg-muted"
        >
          <Bell className="h-5 w-5 text-foreground" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
              {unread}
            </span>
          )}
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"
              aria-label="Account menu"
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-navy-gradient text-white text-sm font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{displayEmail}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings"><User className="mr-2 h-4 w-4" /> My Account</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/billing"><CreditCard className="mr-2 h-4 w-4" /> Billing</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/support"><LifeBuoy className="mr-2 h-4 w-4" /> Support</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
