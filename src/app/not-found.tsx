import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Compass } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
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
      <p className="mt-2 max-w-sm text-muted-foreground">
        {t("subtitle")}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          asChild
          className="min-h-[48px] rounded-full bg-brand-gradient px-8 font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
        >
          <Link href="/">{t("goHome")}</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="min-h-[48px] rounded-full px-8 text-navy dark:text-white"
        >
          <Link href="/dashboard">{t("goDashboard")}</Link>
        </Button>
      </div>
    </div>
  );
}
