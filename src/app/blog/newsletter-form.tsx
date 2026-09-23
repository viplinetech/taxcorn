"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function NewsletterForm() {
  const t = useTranslations("newsletterForm");

  return (
    <form
      className="mt-6 flex w-full max-w-md flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success(t("toastSuccess"));
        (e.target as HTMLFormElement).reset();
      }}
    >
      <Input
        type="email"
        required
        placeholder={t("placeholder")}
        aria-label={t("ariaLabel")}
        className="min-h-[48px] rounded-full border-white/20 bg-white/10 text-white placeholder:text-white/50"
      />
      <Button
        type="submit"
        className="min-h-[48px] shrink-0 rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02]"
      >
        {t("subscribe")}
      </Button>
    </form>
  );
}
