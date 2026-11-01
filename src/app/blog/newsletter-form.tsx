"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function NewsletterForm() {
  const t = useTranslations("newsletterForm");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = new FormData(form).get("email");
    setSubmitting(true);
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't subscribe. Please try again.");
      return;
    }
    toast.success(t("toastSuccess"));
    form.reset();
  }

  return (
    <form className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row" onSubmit={handleSubmit} method="post">
      <Input
        type="email"
        name="email"
        required
        placeholder={t("placeholder")}
        aria-label={t("ariaLabel")}
        className="min-h-[48px] rounded-full border-white/20 bg-white/10 text-white placeholder:text-white/50"
      />
      <Button
        type="submit"
        disabled={submitting}
        className="min-h-[48px] shrink-0 rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
      >
        {submitting ? "…" : t("subscribe")}
      </Button>
    </form>
  );
}
