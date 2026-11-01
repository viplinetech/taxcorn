"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, ShieldCheck, Lock } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SloganBadge } from "@/components/shared/slogan-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

export default function LoginPage() {
  const t = useTranslations("login");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const loginSchema = z.object({
    email: z.string().email(t("validation.email")),
    password: z.string().min(1, t("validation.password")),
  });
  type LoginForm = z.infer<typeof loginSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      toast.error(
        result.error === "CredentialsSignin"
          ? t("validation.invalidCredentials")
          : result.error
      );
      return;
    }

    toast.success(t("toastWelcome"));

    // Staff (ADMIN/SUPPORT) always land in the back office, never the customer
    // dashboard, regardless of any callbackUrl - unless that callback already points
    // into the back office itself (e.g. a deep link to a specific staff page).
    const session = await getSession();
    const callbackUrl = searchParams.get("callbackUrl");
    const isStaff = session?.user?.role === "ADMIN" || session?.user?.role === "SUPPORT";

    if (isStaff) {
      router.push(callbackUrl?.startsWith("/taxcornbackoffice") ? callbackUrl : "/taxcornbackoffice");
    } else {
      router.push(callbackUrl ?? "/dashboard");
    }
  };

  return (
    <div className="flex min-h-svh flex-1 flex-col lg:flex-row">
      {/* Form side */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-16">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center text-center">
            <Logo size="lg" />
            <SloganBadge className="mt-4" />
          </div>

          {/* method="post" is a fallback, not the real submit path (handleSubmit below
              intercepts and calls next-auth's signIn()). It matters only if the page's
              JS fails to load/hydrate: without it, a browser defaults a plain <form> to
              GET, which would put the email and password straight into the URL - visible
              in browser history and every access log between here and the server. */}
          <form onSubmit={handleSubmit(onSubmit)} method="post" className="mt-8 space-y-5" noValidate>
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

            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t("passwordLabel")}</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-navy dark:text-white hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("passwordPlaceholder")}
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

            <div className="flex items-center gap-2">
              <Checkbox id="remember" />
              <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground">
                {t("rememberMe")}
              </Label>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
            >
              {isSubmitting ? t("loggingIn") : t("logIn")}
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">{t("or")}</span>
              <Separator className="flex-1" />
            </div>

            <Button
              type="button"
              variant="outline"
              className="min-h-[48px] w-full gap-2 rounded-full"
              onClick={() => toast.info(t("googleComingSoon"))}
            >
              <GoogleIcon /> {t("continueGoogle")}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link href="/register" className="font-medium text-navy dark:text-white hover:underline">
              {t("getStartedFree")}
            </Link>
          </p>

          <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-forest" aria-hidden="true" /> {t("sslEncrypted")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden="true" /> {t("gdprCompliant")}
            </span>
          </div>
        </div>
      </div>

      {/* Brand visual side */}
      <div className="relative hidden overflow-hidden bg-navy-gradient lg:flex lg:w-1/2 lg:items-center lg:justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(20,184,166,0.22),transparent_50%)]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-emerald/20 blur-3xl" aria-hidden="true" />
        <div className="relative flex max-w-md flex-col items-center px-10 text-center text-white">
          <span className="rounded-full border border-teal/40 bg-teal/10 px-4 py-1.5 text-sm text-teal">
            {t("sideBadge")}
          </span>
          <h2 className="mt-6 font-heading text-3xl font-bold leading-tight">
            {t("sideTitle")}
          </h2>
          <p className="mt-4 text-white/70">
            {t("sideSubtitle")}
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3.02c-1.08.72-2.45 1.15-4.05 1.15-3.11 0-5.75-2.1-6.69-4.93H1.3v3.10A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.31 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.6l4.01 3.1C6.25 6.86 8.89 4.75 12 4.75z"
      />
    </svg>
  );
}
