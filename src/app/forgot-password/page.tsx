"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SloganBadge } from "@/components/shared/slogan-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const t = useTranslations("forgotPassword");
  const [sent, setSent] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const schema = z.object({
    email: z.string().email(t("validation.email")),
  });
  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: data.email }),
    }).catch(() => null);
    // Always show success, whether or not an account matched - prevents using
    // this form to probe which emails are registered.
    setSentTo(data.email);
    setSent(true);
  };

  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center bg-background px-4 py-12 sm:px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" />
          <SloganBadge className="mt-4" />
        </div>

        <Card className="mt-8 rounded-2xl border-border shadow-sm">
          <CardContent className="p-6">
            {sent ? (
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest/10">
                  <MailCheck className="h-6 w-6 text-forest" aria-hidden="true" />
                </div>
                <h1 className="mt-4 font-heading text-xl font-semibold text-navy dark:text-white">
                  {t("sentTitle")}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("sentDesc", { email: sentTo })}
                </p>
              </div>
            ) : (
              <>
                <h1 className="font-heading text-xl font-semibold text-navy dark:text-white">
                  {t("title")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("subtitle")}
                </p>
                <form onSubmit={handleSubmit(onSubmit)} method="post" className="mt-6 space-y-4" noValidate>
                  <div>
                    <Label htmlFor="email">{t("emailLabel")}</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("emailPlaceholder")}
                      className="mt-1.5 min-h-[48px]"
                      {...register("email")}
                      aria-invalid={!!errors.email}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-sm text-destructive">{errors.email.message}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
                  >
                    {isSubmitting ? t("sending") : t("sendResetLink")}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        <Link
          href="/login"
          className="mt-6 flex items-center justify-center gap-1.5 text-sm font-medium text-navy dark:text-white hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t("backToLogin")}
        </Link>
      </div>
    </div>
  );
}
