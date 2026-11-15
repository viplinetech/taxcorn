"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SloganBadge } from "@/components/shared/slogan-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

export default function ResetPasswordPage() {
  const t = useTranslations("resetPassword");
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const schema = z
    .object({
      password: z.string().min(8, t("validation.password")),
      confirmPassword: z.string().min(1, t("validation.confirmPassword")),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("validation.passwordsMismatch"),
      path: ["confirmPassword"],
    });

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    if (!token) {
      toast.error("This reset link is invalid. Please request a new one.");
      return;
    }
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: data.password }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't reset your password. Please try again.");
      return;
    }
    setDone(true);
    toast.success(t("toastSuccess"));
    setTimeout(() => router.push("/login"), 1500);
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
            {!token ? (
              <div className="flex flex-col items-center text-center">
                <h1 className="font-heading text-xl font-semibold text-navy dark:text-white">
                  Invalid reset link
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  This password reset link is missing or invalid. Please request a new one.
                </p>
                <Link
                  href="/forgot-password"
                  className="mt-4 text-sm font-medium text-navy dark:text-white hover:underline"
                >
                  Request a new link
                </Link>
              </div>
            ) : done ? (
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-forest/10">
                  <CheckCircle2 className="h-6 w-6 text-forest" aria-hidden="true" />
                </div>
                <h1 className="mt-4 font-heading text-xl font-semibold text-navy dark:text-white">
                  {t("doneTitle")}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t("doneDesc")}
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
                {/* method="post" fallback - see login/page.tsx for why this matters here. */}
                <form onSubmit={handleSubmit(onSubmit)} method="post" className="mt-6 space-y-4" noValidate>
                  <div>
                    <Label htmlFor="password">{t("newPassword")}</Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder={t("newPasswordPlaceholder")}
                        className="min-h-[48px] pr-11"
                        {...register("password")}
                        aria-invalid={!!errors.password}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1.5 text-sm text-destructive">{errors.password.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">{t("confirmPassword")}</Label>
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder={t("confirmPasswordPlaceholder")}
                      className="mt-1.5 min-h-[48px]"
                      {...register("confirmPassword")}
                      aria-invalid={!!errors.confirmPassword}
                    />
                    {errors.confirmPassword && (
                      <p className="mt-1.5 text-sm text-destructive">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
                  >
                    {isSubmitting ? t("resetting") : t("resetPassword")}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        <Link
          href="/login"
          className="mt-6 flex items-center justify-center text-sm font-medium text-navy dark:text-white hover:underline"
        >
          {t("backToLogin")}
        </Link>
      </div>
    </div>
  );
}
