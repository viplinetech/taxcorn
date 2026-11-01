"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export function ContactForm() {
  const t = useTranslations("contactForm");
  const [submitted, setSubmitted] = useState(false);

  const contactSchema = z.object({
    name: z.string().min(2, t("validation.name")),
    email: z.string().email(t("validation.email")),
    subject: z.string().min(3, t("validation.subject")),
    message: z.string().min(10, t("validation.message")),
  });
  type ContactValues = z.infer<typeof contactSchema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactValues) => {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't send your message. Please try again.");
      return;
    }
    toast.success(t("toastSuccess"));
    reset();
    setSubmitted(true);
  };

  return (
    <Card className="rounded-2xl border-border shadow-sm">
      <CardContent className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center gap-4 py-10 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient shadow-brand"
              >
                <Check className="h-8 w-8 text-white" strokeWidth={3} aria-hidden="true" />
              </motion.div>
              <h3 className="font-heading text-lg font-semibold text-navy dark:text-white">
                {t("successTitle")}
              </h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                {t("successDesc")}
              </p>
              <Button
                variant="outline"
                className="mt-2 min-h-[48px] rounded-full"
                onClick={() => setSubmitted(false)}
              >
                {t("sendAnother")}
              </Button>
            </motion.div>
          ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onSubmit={handleSubmit(onSubmit)} method="post" className="flex flex-col gap-5" noValidate>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">{t("fullName")}</Label>
              <Input
                id="name"
                placeholder={t("namePlaceholder")}
                className="min-h-[48px]"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t("emailPlaceholder")}
                className="min-h-[48px]"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="subject">{t("subject")}</Label>
            <Input
              id="subject"
              placeholder={t("subjectPlaceholder")}
              className="min-h-[48px]"
              aria-invalid={!!errors.subject}
              {...register("subject")}
            />
            {errors.subject && (
              <p className="text-xs text-destructive">{errors.subject.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="message">{t("message")}</Label>
            <Textarea
              id="message"
              rows={5}
              placeholder={t("messagePlaceholder")}
              aria-invalid={!!errors.message}
              {...register("message")}
            />
            {errors.message && (
              <p className="text-xs text-destructive">{errors.message.message}</p>
            )}
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand transition-brand hover:scale-[1.02] sm:w-auto sm:self-start sm:px-8"
          >
            {isSubmitting ? t("sending") : t("send")}
          </Button>
        </motion.form>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
