"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Menu } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LanguageSelector } from "@/components/shared/language-selector";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function PublicHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const t = useTranslations("nav");
  const c = useTranslations("common");

  // Staff (ADMIN/SUPPORT) accounts never show a signed-in state on public pages,
  // even though they do have a session — an admin session cookie leaking or being
  // hijacked shouldn't be visible/confirmable from the public marketing site. Only
  // regular customers get the Login/Get Started -> Dashboard swap.
  const showDashboardLink = session?.user?.role === "USER";

  const NAV_LINKS = [
    { href: "/how-it-works", label: t("howItWorks") },
    { href: "/pricing", label: t("pricing") },
    { href: "/blog", label: t("blog") },
    { href: "/help", label: t("help") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-navy transition-shadow duration-200",
        scrolled
          ? "shadow-[0_4px_24px_-4px_rgba(15,30,58,0.45)] border-white/10"
          : "border-transparent"
      )}
    >
      {/* Mobile utility bar - theme + language + auth always visible, never buried in the menu */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0a1730] px-4 py-1.5 lg:hidden">
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <LanguageSelector variant="compact" inverted className="h-8 px-1.5" />
        </div>
        <div className="flex items-center gap-2">
          {showDashboardLink ? (
            <Button
              asChild
              size="sm"
              className="h-7 rounded-full bg-brand-gradient px-3 text-xs font-semibold text-white shadow-brand border-0"
            >
              <Link href="/dashboard">{c("dashboard")}</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs font-medium text-white/80 hover:text-white"
              >
                {c("logIn")}
              </Link>
              <Button
                asChild
                size="sm"
                className="h-7 rounded-full bg-brand-gradient px-3 text-xs font-semibold text-white shadow-brand border-0"
              >
                <Link href="/register">{c("getStarted")}</Link>
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo size="md" inverted />

        <nav className="hidden lg:flex lg:items-center lg:gap-8" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-1 text-sm font-medium text-white/75 transition-colors hover:text-white",
                  active && "text-white font-semibold"
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-brand-gradient" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSelector inverted />
          <ThemeToggle />
          {showDashboardLink ? (
            <Button
              asChild
              className="min-h-[44px] rounded-full bg-brand-gradient text-white font-semibold shadow-brand hover:scale-[1.02] transition-brand border-0"
            >
              <Link href="/dashboard">{c("dashboard")}</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="min-h-[44px] rounded-full text-white/85 hover:bg-white/10 hover:text-white border border-white/15"
              >
                <Link href="/login">{c("logIn")}</Link>
              </Button>
              <Button
                asChild
                className="min-h-[44px] rounded-full bg-brand-gradient text-white font-semibold shadow-brand hover:scale-[1.02] transition-brand border-0"
              >
                <Link href="/register">{c("getStarted")}</Link>
              </Button>
            </>
          )}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="min-h-[48px] min-w-[48px] lg:hidden text-white hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px]">
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between">
                <Logo size="sm" />
              </SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-1 px-4" aria-label="Mobile">
              {NAV_LINKS.map((link) => (
                <SheetClose asChild key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "flex min-h-[48px] items-center rounded-md px-3 text-base font-medium text-foreground border-l-2 border-transparent transition-colors hover:border-teal hover:bg-teal/5",
                      pathname === link.href &&
                        "border-teal text-navy dark:text-white bg-teal/5"
                    )}
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              ))}
            </nav>
            <div className="mt-6 flex flex-col gap-3 px-4">
              {showDashboardLink ? (
                <SheetClose asChild>
                  <Button
                    asChild
                    className="min-h-[48px] rounded-full bg-brand-gradient text-white font-semibold shadow-brand border-0"
                  >
                    <Link href="/dashboard">{c("dashboard")}</Link>
                  </Button>
                </SheetClose>
              ) : (
                <>
                  <SheetClose asChild>
                    <Button asChild variant="outline" className="min-h-[48px] rounded-full">
                      <Link href="/login">{c("login")}</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      asChild
                      className="min-h-[48px] rounded-full bg-brand-gradient text-white font-semibold shadow-brand border-0"
                    >
                      <Link href="/register">{c("getStartedFree")}</Link>
                    </Button>
                  </SheetClose>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
