"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Eye, EyeOff, ShieldCheck, Lock } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SloganBadge } from "@/components/shared/slogan-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: { sitekey: string; callback: (token: string) => void }) => void;
    };
  }
}

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  function renderTurnstile(el: HTMLDivElement | null) {
    if (!el || !TURNSTILE_SITE_KEY || !window.turnstile || el.dataset.rendered) return;
    el.dataset.rendered = "true";
    window.turnstile.render(el, {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => setCaptchaToken(token),
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address";
    if (password.length < 8) e.password = "Password must be at least 8 characters";
    if (password !== confirmPassword) e.confirmPassword = "Passwords don't match";
    if (!agreeTerms) e.agreeTerms = "You must agree to the terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, captchaToken }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Registration failed. Please try again.");
      return;
    }

    // Auto-sign-in straight after registration, matching how 0asistax/GoFile do it -
    // no redundant "now go log in with what you just typed" step. Falls back to /login
    // only if this specific sign-in attempt somehow fails (e.g. rate limit already hit).
    const signInResult = await signIn("credentials", { email, password, redirect: false });
    if (signInResult?.error) {
      toast.success("Account created. Please log in.");
      router.push("/login");
      return;
    }

    toast.success("Welcome to TaxCorn!");
    router.push("/dashboard");
  }

  return (
    <div className="relative flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
      {TURNSTILE_SITE_KEY && (
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      )}
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" />
          <SloganBadge className="mt-4" />
        </div>

        {/* method="post": fallback only (handleSubmit intercepts normally) - stops a
            password ending up in the URL/browser history if the page's JS fails to load. */}
        <form onSubmit={handleSubmit} method="post" className="mt-8 space-y-5" noValidate>
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="e.g. sarah@example.co.uk"
              className="mt-1.5 min-h-[48px]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="mt-1.5 text-sm text-destructive">{errors.email}</p>}
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative mt-1.5">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                className="min-h-[48px] pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-sm text-destructive">{errors.password}</p>}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              className="mt-1.5 min-h-[48px]"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              aria-invalid={!!errors.confirmPassword}
            />
            {errors.confirmPassword && (
              <p className="mt-1.5 text-sm text-destructive">{errors.confirmPassword}</p>
            )}
          </div>

          <div className="flex items-start gap-2">
            <Checkbox id="agreeTerms" checked={agreeTerms} onCheckedChange={(c) => setAgreeTerms(!!c)} className="mt-0.5" />
            <Label htmlFor="agreeTerms" className="text-sm font-normal leading-snug text-muted-foreground">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-teal underline">Terms of Service</Link> and{" "}
              <Link href="/privacy" target="_blank" className="text-teal underline">Privacy Policy</Link>
            </Label>
          </div>
          {errors.agreeTerms && <p className="text-sm text-destructive">{errors.agreeTerms}</p>}

          {TURNSTILE_SITE_KEY && <div ref={renderTurnstile} />}

          <Button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
          >
            {submitting ? "Creating account…" : "Create free account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-navy dark:text-white hover:underline">
            Log in
          </Link>
        </p>

        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-forest" aria-hidden="true" /> SSL encrypted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-forest" aria-hidden="true" /> GDPR compliant
          </span>
        </div>
      </div>
    </div>
  );
}
