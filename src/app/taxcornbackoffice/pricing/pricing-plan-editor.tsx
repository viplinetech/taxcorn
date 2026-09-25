"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, X, Save, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type PlanKey = "vat" | "incomeTax" | "bundle" | "ct600";

type PlanState = {
  price: number;
  period: "year" | "filing";
  badge: string;
  highlight: boolean;
  features: string[];
};

export function PricingPlanEditor({
  planKey,
  label,
  initial,
}: {
  planKey: PlanKey;
  label: string;
  initial: PlanState;
}) {
  const [state, setState] = useState<PlanState>(initial);
  const [newFeature, setNewFeature] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  function update<K extends keyof PlanState>(key: K, value: PlanState[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  function addFeature() {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    if (state.features.length >= 20) {
      toast.error("Maximum 20 features per plan.");
      return;
    }
    update("features", [...state.features, trimmed]);
    setNewFeature("");
  }

  function removeFeature(index: number) {
    update("features", state.features.filter((_, i) => i !== index));
  }

  async function save() {
    if (state.price <= 0) {
      toast.error("Price must be greater than zero.");
      return;
    }
    if (state.features.length === 0) {
      toast.error("Add at least one feature.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/staff/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: planKey,
        price: state.price,
        period: state.period,
        badge: state.badge || null,
        highlight: state.highlight,
        features: state.features,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't save this plan.");
      return;
    }
    setDirty(false);
    toast.success(`${label} plan updated — live on the public site now.`);
  }

  return (
    <Card className="rounded-2xl border-border">
      <CardContent className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">{label}</h2>
          {state.highlight && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-gradient px-3 py-1 text-xs font-semibold text-white">
              <Star className="h-3 w-3" /> Highlighted
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Price (£)</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={state.price}
              onChange={(e) => update("price", Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Billed per</Label>
            <Select value={state.period} onValueChange={(v) => update("period", v as "year" | "filing")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="filing">Filing</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Badge (optional, e.g. &ldquo;Most popular&rdquo;)</Label>
          <Input
            value={state.badge}
            maxLength={60}
            onChange={(e) => update("badge", e.target.value)}
            placeholder="No badge"
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <Label className="text-sm">Highlight this plan on the pricing page</Label>
          <Switch checked={state.highlight} onCheckedChange={(v) => update("highlight", v)} />
        </div>

        <div className="space-y-2">
          <Label>Features</Label>
          <ul className="space-y-1.5">
            {state.features.map((f, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm">
                <span className="flex-1">{f}</span>
                <button
                  type="button"
                  onClick={() => removeFeature(i)}
                  aria-label="Remove feature"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Input
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addFeature();
                }
              }}
              placeholder="Add a feature…"
              maxLength={200}
            />
            <Button type="button" variant="outline" size="icon" onClick={addFeature} aria-label="Add feature">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Button
          onClick={save}
          disabled={saving || !dirty}
          className="min-h-[44px] w-full bg-brand-gradient text-white disabled:opacity-50"
        >
          <Save className="mr-1.5 h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
        </Button>
      </CardContent>
    </Card>
  );
}
