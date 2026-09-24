"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Upload, Globe, EyeOff, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useBranding } from "@/components/shared/branding-provider";
import { ChangePasswordForm } from "@/components/shared/change-password-form";

export default function BackOfficeSettings() {
  const branding = useBranding();
  const [indexable, setIndexable] = useState(true);
  const [uploading, setUploading] = useState<"light" | "dark" | null>(null);
  const [loadedIndexable, setLoadedIndexable] = useState(false);
  const [logoUrls, setLogoUrls] = useState({
    light: branding.lightLogoUrl,
    dark: branding.darkLogoUrl,
  });

  // BrandingProvider only carries logos, so pull the crawl-toggle state separately on mount.
  useEffect(() => {
    fetch("/api/staff/site-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setIndexable(data.siteIndexable);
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
