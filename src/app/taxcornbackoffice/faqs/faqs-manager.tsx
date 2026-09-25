"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, ChevronUp, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";

type Section = "home" | "pricing";
type Faq = {
  id: string;
  question: string;
  answer: string;
  sections: Section[];
  published: boolean;
  order: number;
};

const EMPTY_DRAFT: Omit<Faq, "id" | "published" | "order"> = { question: "", answer: "", sections: ["home"] };

export function FaqsManager({ initial }: { initial: Faq[] }) {
  const [items, setItems] = useState<Faq[]>(initial);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function createFaq() {
    if (!draft.question.trim() || !draft.answer.trim()) {
      toast.error("Question and answer are both required.");
      return;
    }
    if (draft.sections.length === 0) {
      toast.error("Select at least one section to show this FAQ on.");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/staff/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    setCreating(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't create FAQ.");
      return;
    }
    const { faq } = await res.json();
    setItems((prev) => [...prev, { ...faq, sections: faq.sections as Section[] }]);
    setDraft(EMPTY_DRAFT);
    toast.success("FAQ added.");
  }

  async function saveFaq(item: Faq) {
    if (item.sections.length === 0) {
      toast.error("Select at least one section.");
      return;
    }
    setSavingId(item.id);
    const res = await fetch(`/api/staff/faqs/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: item.question,
        answer: item.answer,
        sections: item.sections,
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

  async function deleteFaq(id: string) {
    if (!confirm("Delete this FAQ permanently?")) return;
    const res = await fetch(`/api/staff/faqs/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Couldn't delete FAQ.");
      return;
    }
    setItems((prev) => prev.filter((f) => f.id !== id));
    toast.success("FAQ deleted.");
  }

  function update(id: string, patch: Partial<Faq>) {
    setItems((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function toggleSection(sections: Section[], section: Section): Section[] {
    return sections.includes(section) ? sections.filter((s) => s !== section) : [...sections, section];
  }

  function move(id: string, direction: -1 | 1) {
    const index = items.findIndex((f) => f.id === id);
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= items.length) return;
    const next = [...items];
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
    const reordered = next.map((f, i) => ({ ...f, order: i }));
    setItems(reordered);
    Promise.all(
      [reordered[index], reordered[swapIndex]].map((f) =>
        fetch(`/api/staff/faqs/${f.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: f.question, answer: f.answer, sections: f.sections, published: f.published, order: f.order }),
        })
      )
    ).catch(() => toast.error("Couldn't save new order."));
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-border">
        <CardContent className="space-y-4 p-6">
          <h2 className="font-heading text-lg font-semibold">Add an FAQ</h2>
          <div className="space-y-1.5">
            <Label>Question</Label>
            <Input value={draft.question} onChange={(e) => setDraft((d) => ({ ...d, question: e.target.value }))} maxLength={300} />
          </div>
          <div className="space-y-1.5">
            <Label>Answer</Label>
            <Textarea value={draft.answer} onChange={(e) => setDraft((d) => ({ ...d, answer: e.target.value }))} maxLength={2000} rows={3} />
          </div>
          <SectionPicker sections={draft.sections} onToggle={(s) => setDraft((d) => ({ ...d, sections: toggleSection(d.sections, s) }))} />
          <Button onClick={createFaq} disabled={creating} className="min-h-[44px] bg-brand-gradient text-white">
            <Plus className="mr-1.5 h-4 w-4" /> {creating ? "Adding…" : "Add FAQ"}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {items.map((item, i) => (
          <Card key={item.id} className="rounded-2xl border-border">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => move(item.id, -1)} aria-label="Move up">
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" disabled={i === items.length - 1} onClick={() => move(item.id, 1)} aria-label="Move down">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Published</Label>
                    <Switch checked={item.published} onCheckedChange={(v) => update(item.id, { published: v })} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteFaq(item.id)} aria-label="Delete FAQ">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Question</Label>
                <Input value={item.question} onChange={(e) => update(item.id, { question: e.target.value })} maxLength={300} />
              </div>
              <div className="space-y-1.5">
                <Label>Answer</Label>
                <Textarea value={item.answer} onChange={(e) => update(item.id, { answer: e.target.value })} maxLength={2000} rows={3} />
              </div>
              <SectionPicker sections={item.sections} onToggle={(s) => update(item.id, { sections: toggleSection(item.sections, s) })} />
              <Button
                onClick={() => saveFaq(item)}
                disabled={savingId === item.id}
                className="min-h-[44px] bg-navy text-white hover:bg-navy/90"
              >
                <Save className="mr-1.5 h-4 w-4" /> {savingId === item.id ? "Saving…" : "Save"}
              </Button>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No FAQs yet.</p>
        )}
      </div>
    </div>
  );
}

function SectionPicker({ sections, onToggle }: { sections: Section[]; onToggle: (s: Section) => void }) {
  return (
    <div className="flex items-center gap-6">
      <Label className="text-sm text-muted-foreground">Show on:</Label>
      {(["home", "pricing"] as const).map((s) => (
        <label key={s} className="flex items-center gap-2 text-sm">
          <Checkbox checked={sections.includes(s)} onCheckedChange={() => onToggle(s)} />
          {s === "home" ? "Homepage" : "Pricing page"}
        </label>
      ))}
    </div>
  );
}
