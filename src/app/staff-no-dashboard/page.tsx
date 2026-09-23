import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Compass } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

// Rendered in place of /dashboard whenever a staff (ADMIN/SUPPORT) account visits it
// — see src/proxy.ts. Deliberately identical to the site's real not-found page (same
// copy, same single "Go Home" action) so this is indistinguishable from a genuine 404
// rather than an access-denied screen that reveals a staff tier exists.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StaffNoDashboardPage() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center bg-background px-4 py-16 text-center sm:px-6">
      <Logo size="lg" />
      <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-teal/10">
        <Compass className="h-8 w-8 text-teal" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">{t("subtitle")}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          asChild
          className="min-h-[48px] rounded-full bg-brand-gradient px-8 font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
        >
          <Link href="/">{t("goHome")}</Link>
        </Button>
      </div>
    </div>
  );
}
