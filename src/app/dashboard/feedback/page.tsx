"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Star, MessageSquareQuote, Clock, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  published: boolean;
};

export default function FeedbackPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [existing, setExisting] = useState<Testimonial | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/testimonials")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.testimonial) {
          setExisting(data.testimonial);
          setName(data.testimonial.name);
          setRole(data.testimonial.role);
          setQuote(data.testimonial.quote);
          setRating(data.testimonial.rating);
        } else if (session?.user?.name) {
          setName(session.user.name);
        }
      })
      .finally(() => setLoading(false));
  }, [session]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !role.trim() || quote.trim().length < 10) {
      toast.error("Please fill in your name, role and a quote of at least 10 characters.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, role, quote, rating }),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't submit your testimonial.");
      return;
    }
    const { testimonial } = await res.json();
    setExisting(testimonial);
    toast.success(existing ? "Testimonial updated - awaiting re-approval." : "Thank you! Your testimonial is awaiting approval.");
  }

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Share your feedback</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Happy with TaxCorn? Your quote might be featured on our homepage.
        </p>
      </div>

      {existing && (
        <Card className="rounded-2xl border-border bg-muted/30">
          <CardContent className="flex items-center gap-3 p-4">
            {existing.published ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--forest)]" />
                <p className="text-sm">Your testimonial is live on the homepage. Edit it below any time - it&apos;ll need re-approval after changes.</p>
              </>
            ) : (
              <>
                <Clock className="h-5 w-5 shrink-0 text-[var(--info)]" />
                <p className="text-sm">Your testimonial is awaiting review by our team.</p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border-border">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} method="post" className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Your name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className="h-11" />
              </div>
              <div className="space-y-1.5">
                <Label>Role / business</Label>
                <Input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Sole Trader, Graphic Designer"
                  maxLength={160}
                  className="h-11"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Your quote</Label>
              <Textarea
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Tell other customers what you think of TaxCorn…"
                maxLength={1000}
                rows={4}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Rating</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n === 1 ? "" : "s"}`}>
                    <Star className={`h-6 w-6 ${n <= rating ? "fill-teal text-teal" : "text-muted-foreground/30"}`} />
                  </button>
                ))}
              </div>
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="min-h-[48px] w-full rounded-full bg-brand-gradient font-semibold text-white shadow-brand sm:w-auto sm:self-start sm:px-8"
            >
              <MessageSquareQuote className="mr-1.5 h-4 w-4" />
              {saving ? "Submitting…" : existing ? "Update testimonial" : "Submit testimonial"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
