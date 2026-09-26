"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Upload, Globe, EyeOff, ShieldCheck, Mail, ScrollText, Save, CalendarDays } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useBranding } from "@/components/shared/branding-provider";
import { ChangePasswordForm } from "@/components/shared/change-password-form";
import type { MtdCalendar } from "@/lib/site-settings";

export default function BackOfficeSettings() {
  const branding = useBranding();
  const [indexable, setIndexable] = useState(true);
  const [uploading, setUploading] = useState<"light" | "dark" | null>(null);
  const [loadedIndexable, setLoadedIndexable] = useState(false);
  const [logoUrls, setLogoUrls] = useState({
    light: branding.lightLogoUrl,
    dark: branding.darkLogoUrl,
  });
  const [supportEmail, setSupportEmail] = useState("");
  const [companyLegalText, setCompanyLegalText] = useState("");
  const [savingContact, setSavingContact] = useState(false);
  const [calendar, setCalendar] = useState<MtdCalendar | null>(null);
  const [savingCalendar, setSavingCalendar] = useState(false);

  // BrandingProvider only carries logos, so pull the rest of site settings separately on mount.
  useEffect(() => {
    fetch("/api/staff/site-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setIndexable(data.siteIndexable);
        setSupportEmail(data.supportEmail ?? "");
        setCompanyLegalText(data.companyLegalText ?? "");
        setCalendar(data.mtdCalendar ?? null);
      })
      .finally(() => setLoadedIndexable(true));
  }, []);

  async function toggleIndexable(next: boolean) {
    setIndexable(next);
    const res = await fetch("/api/staff/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteIndexable: next }),
    });
    if (!res.ok) {
      setIndexable(!next);
      toast.error("Couldn't update crawling setting.");
      return;
    }
    toast.success(next ? "Site is now crawlable by search engines." : "Site is now hidden from search engines.");
  }

  async function saveContactInfo() {
    if (!supportEmail.trim() || !companyLegalText.trim()) {
      toast.error("Support email and legal text can't be empty.");
      return;
    }
    setSavingContact(true);
    const res = await fetch("/api/staff/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ supportEmail, companyLegalText }),
    });
    setSavingContact(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't save contact details.");
      return;
    }
    toast.success("Contact details updated - live on the site now.");
  }

  function updateQuarter(index: number, field: "label" | "from" | "to" | "due", value: string) {
    if (!calendar) return;
    const quarters = calendar.quarters.map((q, i) => (i === index ? { ...q, [field]: value } : q));
    setCalendar({ ...calendar, quarters });
  }

  async function saveCalendar() {
    if (!calendar) return;
    setSavingCalendar(true);
    const res = await fetch("/api/staff/site-settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mtdCalendar: calendar }),
    });
    setSavingCalendar(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Couldn't save the MTD calendar.");
      return;
    }
    toast.success("MTD deadline calendar updated.");
  }

  async function handleUpload(variant: "light" | "dark", file: File) {
    setUploading(variant);
    // Show the picked file instantly, before the network round-trip even resolves.
    const objectUrl = URL.createObjectURL(file);
    setLogoUrls((prev) => ({ ...prev, [variant]: objectUrl }));

    const formData = new FormData();
    formData.set("variant", variant);
    formData.set("file", file);
    const res = await fetch("/api/staff/branding", { method: "POST", body: formData });
    setUploading(null);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      toast.error(body.error ?? "Upload failed.");
      setLogoUrls((prev) => ({ ...prev, [variant]: variant === "light" ? branding.lightLogoUrl : branding.darkLogoUrl }));
      return;
    }
    const { url } = await res.json();
    URL.revokeObjectURL(objectUrl);
    setLogoUrls((prev) => ({ ...prev, [variant]: url }));
    toast.success(`${variant === "light" ? "Light" : "Dark"} logo updated.`);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Site-wide branding and visibility controls.</p>
      </div>

      <section className="rounded-2xl border border-border bg-muted/30 p-6 space-y-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" /> Change your password
        </h2>
        <ChangePasswordForm />
      </section>

      <section className="rounded-2xl border border-border bg-muted/30 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Search engine crawling</h2>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {indexable ? <Globe className="h-5 w-5 text-[var(--forest)] mt-0.5" /> : <EyeOff className="h-5 w-5 text-[var(--info)] mt-0.5" />}
            <div>
              <p className="text-sm font-medium">{indexable ? "Site is crawlable" : "Site is hidden from search engines"}</p>
              <p className="mt-0.5 text-xs text-muted-foreground max-w-md">
                Turning this off adds a sitewide Disallow to robots.txt and a noindex tag to every page.
                Useful before a real public launch. /dashboard and /taxcornbackoffice are always blocked either way.
              </p>
            </div>
          </div>
          <Switch checked={indexable} onCheckedChange={toggleIndexable} disabled={!loadedIndexable} />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-muted/30 p-6 space-y-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Logo</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          <LogoUploader
            label="Light mode logo"
            currentUrl={logoUrls.light}
            uploading={uploading === "light"}
            onSelect={(file) => handleUpload("light", file)}
          />
          <LogoUploader
            label="Dark mode logo"
            currentUrl={logoUrls.dark}
            uploading={uploading === "dark"}
            onSelect={(file) => handleUpload("dark", file)}
          />
        </div>
        <p className="text-xs text-muted-foreground/70">PNG, SVG or WEBP, under 2MB. Leave blank to keep the text wordmark.</p>
      </section>

      <section className="rounded-2xl border border-border bg-muted/30 p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
          <Mail className="h-4 w-4" /> Contact & legal details
        </h2>
        <p className="text-xs text-muted-foreground max-w-md">
          Shown on the Contact page and in the site footer. Updating this here changes it everywhere at once.
        </p>
        <div className="space-y-1.5">
          <Label>Support email</Label>
          <Input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            disabled={!loadedIndexable}
            maxLength={200}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5">
            <ScrollText className="h-3.5 w-3.5" /> Footer legal text
          </Label>
          <Textarea
            value={companyLegalText}
            onChange={(e) => setCompanyLegalText(e.target.value)}
            disabled={!loadedIndexable}
            maxLength={1000}
            rows={2}
          />
        </div>
        <Button onClick={saveContactInfo} disabled={savingContact || !loadedIndexable} className="min-h-[44px] bg-navy text-white hover:bg-navy/90">
          <Save className="mr-1.5 h-4 w-4" /> {savingContact ? "Saving…" : "Save contact details"}
        </Button>
      </section>

      {calendar && (
        <section className="rounded-2xl border border-border bg-muted/30 p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <CalendarDays className="h-4 w-4" /> MTD deadline calendar - {calendar.taxYearLabel}
          </h2>
          <p className="text-xs text-muted-foreground max-w-md">
            The quarterly period and submission-due dates shown on the homepage. Roll these forward at the start of each tax year.
          </p>
          <div className="space-y-1.5">
            <Label>Tax year label</Label>
            <Input
              value={calendar.taxYearLabel}
              onChange={(e) => setCalendar({ ...calendar, taxYearLabel: e.target.value })}
              maxLength={20}
              className="max-w-[160px]"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="p-2">Quarter</th>
                  <th className="p-2">Period from</th>
                  <th className="p-2">Period to</th>
                  <th className="p-2">Due</th>
                </tr>
              </thead>
              <tbody>
                {calendar.quarters.map((q, i) => (
                  <tr key={q.key} className="border-b border-border/50 last:border-0">
                    <td className="p-2 font-medium">{q.label}</td>
                    <td className="p-2">
                      <Input type="date" value={q.from} onChange={(e) => updateQuarter(i, "from", e.target.value)} className="h-9" />
                    </td>
                    <td className="p-2">
                      <Input type="date" value={q.to} onChange={(e) => updateQuarter(i, "to", e.target.value)} className="h-9" />
                    </td>
                    <td className="p-2">
                      <Input type="date" value={q.due} onChange={(e) => updateQuarter(i, "due", e.target.value)} className="h-9" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button onClick={saveCalendar} disabled={savingCalendar} className="min-h-[44px] bg-navy text-white hover:bg-navy/90">
            <Save className="mr-1.5 h-4 w-4" /> {savingCalendar ? "Saving…" : "Save calendar"}
          </Button>
        </section>
      )}
    </div>
  );
}

function LogoUploader({
  label,
  currentUrl,
  uploading,
  onSelect,
}: {
  label: string;
  currentUrl: string | null;
  uploading: boolean;
  onSelect: (file: File) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-foreground/90">{label}</Label>
      <div
        className={`flex h-28 items-center justify-center rounded-xl border-2 border-dashed p-4 ${
          currentUrl ? "border-border bg-black/20" : "border-border"
        }`}
      >
        {currentUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={currentUrl} alt={label} className="max-h-16 max-w-full object-contain" />
        ) : (
          <span className="text-xs text-muted-foreground/70">No logo uploaded</span>
        )}
      </div>
      <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border text-sm text-foreground/90 hover:bg-muted">
        <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload"}
        <input
          type="file"
          accept="image/png,image/svg+xml,image/webp"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onSelect(e.target.files[0])}
        />
      </label>
    </div>
  );
}
