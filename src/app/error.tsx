"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");
  const [supportEmail, setSupportEmail] = useState("support@taxcorn.co.uk");

  useEffect(() => {
    console.error(error);
  }, [error]);

  useEffect(() => {
    fetch("/api/site-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.supportEmail) setSupportEmail(data.supportEmail);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center bg-background px-4 py-16 text-center sm:px-6">
      <Logo size="lg" />
      <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
        <AlertTriangle className="h-8 w-8 text-red-500" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-heading text-2xl font-bold text-navy dark:text-white sm:text-3xl">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        {t.rich("subtitle", {
          email: () => (
            <a
              href={`mailto:${supportEmail}`}
              className="font-medium text-navy dark:text-white hover:underline"
            >
              {supportEmail}
            </a>
          ),
        })}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button
          onClick={() => reset()}
          className="min-h-[48px] rounded-full bg-brand-gradient px-8 font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
        >
          {t("tryAgain")}
        </Button>
        <Button asChild variant="outline" className="min-h-[48px] rounded-full px-8 text-navy dark:text-white">
          <Link href="/">{t("goHome")}</Link>
        </Button>
      </div>
    </div>
  );
}
