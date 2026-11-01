"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Ticket = {
  id: string;
  subject: string;
  category: string;
  description: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  general: "General question",
  hmrc: "Connecting HMRC",
  vat: "VAT Returns",
  "income-tax": "Income Tax",
  billing: "Billing & Subscriptions",
};

export function SupportTicketPanel() {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);

  function loadTickets() {
    fetch("/api/support/tickets")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.tickets) setTickets(data.tickets);
      })
      .finally(() => setLoadingTickets(false));
  }

  useEffect(() => {
    loadTickets();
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
    toast.success("Your support ticket has been sent. We typically respond within 24 hours.");
    setSubject("");
    setDescription("");
    setCategory("general");
    loadTickets();
  }

  return (
    <div className="space-y-6">
      <Card className="p-5 md:p-6 space-y-4">
        <h2 className="font-heading text-lg font-semibold">Submit a support ticket</h2>
        <form onSubmit={handleSubmit} method="post" className="space-y-4">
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
          <Button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
          >
            <Send className="mr-1.5 h-4 w-4" />
            {submitting ? "Sending…" : "Send to Support Team"}
          </Button>
        </form>
      </Card>

      <div>
        <h2 className="mb-3 font-heading text-lg font-semibold">Your tickets</h2>
        {loadingTickets ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : tickets.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted-foreground">
            You haven&apos;t submitted any support tickets yet.
          </Card>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <Card key={t.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{t.subject}</p>
                      {t.status === "OPEN" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--info)]/10 px-2 py-0.5 text-xs font-medium text-[var(--info)]">
                          <Clock className="h-3 w-3" /> Open
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--forest)]/10 px-2 py-0.5 text-xs font-medium text-[var(--forest)]">
                          <CheckCircle2 className="h-3 w-3" /> Resolved
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{CATEGORY_LABELS[t.category] ?? t.category}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString("en-GB")}</p>
                </div>
                <p className="mt-2 text-sm text-foreground/80">{t.description}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
