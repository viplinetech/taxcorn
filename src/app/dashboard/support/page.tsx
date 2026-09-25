"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Search, Rocket, Link2, Receipt, FileText, Building2, CreditCard,
  MessageCircle, Mail,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { popularArticles, supportQuickLinks } from "@/lib/mock-data";

const iconMap: Record<string, typeof Rocket> = {
  Rocket, Link2, Receipt, FileText, Building2, CreditCard,
};

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [supportEmail, setSupportEmail] = useState("support@taxcorn.co.uk");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetch("/api/site-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.supportEmail) setSupportEmail(data.supportEmail);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast.error("Please fill in the subject and description.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, category, description }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't send your ticket. Please try again.");
      return;
    }
    setSubmitted(true);
    toast.success("Your support ticket has been sent. We typically respond within 24 hours.");
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Help &amp; Support</h1>
        <p className="mt-1 text-sm text-muted-foreground">We&apos;re here to help. Search our articles or send us a message.</p>
      </div>

      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search help articles…" className="h-12 pl-9" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {supportQuickLinks.map((l) => {
          const Icon = iconMap[l.icon] ?? Rocket;
          return (
            <button
              key={l.title}
              className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-lg border border-border p-3 text-center hover:border-[var(--teal)] hover:shadow-sm transition-all"
            >
              <Icon className="h-5 w-5 text-[var(--navy)]" />
              <span className="text-xs font-medium">{l.title}</span>
            </button>
          );
        })}
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        <h2 className="font-heading text-lg font-semibold mb-3">Popular Articles</h2>
        <ul className="divide-y divide-border">
          {popularArticles.map((a) => (
            <li key={a.id} className="py-3 flex items-center justify-between gap-3">
              <span className="text-sm">{a.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground">{a.category}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Submit a Support Ticket</h2>
        {submitted ? (
          <div className="rounded-lg border border-[var(--forest)]/30 bg-[var(--forest)]/5 p-6 text-center">
            <p className="font-medium text-[var(--forest)]">Your ticket has been sent</p>
            <p className="mt-1 text-sm text-muted-foreground">We typically respond within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="e.g. My VAT figures won't save"
                  className="h-12"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={200}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-12 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General question</SelectItem>
                    <SelectItem value="hmrc">Connecting HMRC</SelectItem>
                    <SelectItem value="vat">VAT Returns</SelectItem>
                    <SelectItem value="income-tax">Income Tax</SelectItem>
                    <SelectItem value="billing">Billing &amp; Subscriptions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Tell us what's happening. The more detail, the faster we can help."
                className="min-h-[120px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={5000}
                required
              />
            </div>
            <Button type="submit" disabled={submitting} className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105">
              {submitting ? "Sending…" : "Send to Support Team"}
            </Button>
          </form>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5 flex items-center gap-3">
          <MessageCircle className="h-8 w-8 text-[var(--navy)]" />
          <div>
            <p className="text-sm font-medium">Live chat</p>
            <p className="text-xs text-muted-foreground">Chat with our team, coming soon.</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-3">
          <Mail className="h-8 w-8 text-[var(--navy)]" />
          <div>
            <p className="text-sm font-medium">{supportEmail}</p>
            <p className="text-xs text-muted-foreground">We typically respond within 24 hours.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
