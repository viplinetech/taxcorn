"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Star, Save, ChevronUp, ChevronDown, UserRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  published: boolean;
  order: number;
  submitterEmail?: string | null;
};

const EMPTY_DRAFT = { name: "", role: "", quote: "", rating: 5 };

export function TestimonialsManager({ initial }: { initial: Testimonial[] }) {
  const [items, setItems] = useState<Testimonial[]>(initial);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function createTestimonial() {
    if (!draft.name.trim() || !draft.role.trim() || !draft.quote.trim()) {
      toast.error("Name, role and quote are all required.");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/staff/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setCreating(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't create testimonial.");
      return;
    }
    const { testimonial } = await res.json();
    setItems((prev) => [...prev, testimonial]);
    setDraft(EMPTY_DRAFT);
    toast.success("Testimonial added.");
  }

  async function saveTestimonial(item: Testimonial) {
    setSavingId(item.id);
    const res = await fetch(`/api/staff/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: item.name,
        role: item.role,
        quote: item.quote,
        rating: item.rating,
        published: item.published,
        order: item.order,
      }),
    });
    setSavingId(null);
    if (!res.ok) {
      toast.error("Couldn't save changes.");
      return;
    }
    toast.success("Saved.");
  }

  async function deleteTestimonial(id: string) {
    if (!confirm("Delete this testimonial permanently?")) return;
    const res = await fetch(`/api/staff/testimonials/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Couldn't delete testimonial.");
      return;
    }
    setItems((prev) => prev.filter((t) => t.id !== id));
    toast.success("Testimonial deleted.");
  }

  function update(id: string, patch: Partial<Testimonial>) {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function move(id: string, direction: -1 | 1) {
    const index = items.findIndex((t) => t.id === id);
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= items.length) return;
    const next = [...items];
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    const reordered = next.map((t, i) => ({ ...t, order: i }));
    setItems(reordered);
    Promise.all(
      [reordered[index], reordered[swapIndex]].map((t) =>
        fetch(`/api/staff/testimonials/${t.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: t.name, role: t.role, quote: t.quote, rating: t.rating, published: t.published, order: t.order }),
        })
      )
    ).catch(() => toast.error("Couldn't save new order."));
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-border">
        <CardContent className="space-y-4 p-6">
          <h2 className="font-heading text-lg font-semibold">Add a testimonial</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} maxLength={120} />
            </div>
            <div className="space-y-1.5">
              <Label>Role / business</Label>
              <Input value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))} maxLength={160} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Quote</Label>
            <Textarea value={draft.quote} onChange={(e) => setDraft((d) => ({ ...d, quote: e.target.value }))} maxLength={1000} rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label>Rating</Label>
            <RatingPicker value={draft.rating} onChange={(v) => setDraft((d) => ({ ...d, rating: v }))} />
          </div>
          <Button onClick={createTestimonial} disabled={creating} className="min-h-[44px] bg-brand-gradient text-white">
            <Plus className="mr-1.5 h-4 w-4" /> {creating ? "Adding…" : "Add testimonial"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {items.map((item, i) => (
          <Card key={item.id} className="rounded-2xl border-border">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => move(item.id, -1)} aria-label="Move up">
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" disabled={i === items.length - 1} onClick={() => move(item.id, 1)} aria-label="Move down">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  {item.submitterEmail && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--info)]/10 px-2 py-0.5 text-xs font-medium text-[var(--info)]">
                      <UserRound className="h-3 w-3" /> Customer: {item.submitterEmail}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Published</Label>
                    <Switch checked={item.published} onCheckedChange={(v) => update(item.id, { published: v })} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteTestimonial(item.id)} aria-label="Delete testimonial">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input value={item.name} onChange={(e) => update(item.id, { name: e.target.value })} maxLength={120} />
                </div>
                <div className="space-y-1.5">
                  <Label>Role / business</Label>
                  <Input value={item.role} onChange={(e) => update(item.id, { role: e.target.value })} maxLength={160} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Quote</Label>
                <Textarea value={item.quote} onChange={(e) => update(item.id, { quote: e.target.value })} maxLength={1000} rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <RatingPicker value={item.rating} onChange={(v) => update(item.id, { rating: v })} />
              </div>
              <Button
                onClick={() => saveTestimonial(item)}
                disabled={savingId === item.id}
                className="min-h-[44px] bg-navy text-white hover:bg-navy/90"
              >
                <Save className="mr-1.5 h-4 w-4" /> {savingId === item.id ? "Saving…" : "Save"}
              </Button>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No testimonials yet.
          </p>
        )}
      </div>
    </div>
  );
}

function RatingPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} star${n === 1 ? "" : "s"}`}>
          <Star className={`h-5 w-5 ${n <= value ? "fill-teal text-teal" : "text-muted-foreground/30"}`} />
        </button>
      ))}
    </div>
  );
}
