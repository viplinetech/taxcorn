"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { User, Building2, Bell, ShieldCheck, Link2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChangePasswordForm } from "@/components/shared/change-password-form";
import { CompanySearchInput } from "@/components/shared/company-search-input";

type Profile = {
  name: string | null;
  email: string;
  phone: string | null;
  businessName: string | null;
  businessType: string | null;
  utrNumber: string | null;
  vatNumber: string | null;
  companyNumber: string | null;
  businessAddress: string | null;
  createdAt: string;
};

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [personal, setPersonal] = useState({ name: "", phone: "" });
  const [business, setBusiness] = useState({
    businessName: "",
    businessType: "LIMITED_COMPANY",
    utrNumber: "",
    vatNumber: "",
    companyNumber: "",
    businessAddress: "",
  });
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingBusiness, setSavingBusiness] = useState(false);

  const [reminder30, setReminder30] = useState(true);
  const [reminder7, setReminder7] = useState(true);
  const [reminder1, setReminder1] = useState(true);
  const [confirmEmails, setConfirmEmails] = useState(true);
  const [newsEmails, setNewsEmails] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  useEffect(() => {
    fetch("/api/account/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.profile) return;
        setProfile(data.profile);
        setPersonal({ name: data.profile.name ?? "", phone: data.profile.phone ?? "" });
        setBusiness({
          businessName: data.profile.businessName ?? "",
          businessType: data.profile.businessType ?? "LIMITED_COMPANY",
          utrNumber: data.profile.utrNumber ?? "",
          vatNumber: data.profile.vatNumber ?? "",
          companyNumber: data.profile.companyNumber ?? "",
          businessAddress: data.profile.businessAddress ?? "",
        });
      });
  }, []);

  const initials = (profile?.name || profile?.email || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function savePersonal() {
    setSavingPersonal(true);
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(personal),
    });
    setSavingPersonal(false);
    if (!res.ok) {
      toast.error("Couldn't save your changes.");
      return;
    }
    const data = await res.json();
    setProfile(data.profile);
    toast.success("Your changes have been saved.");
  }

  async function saveBusiness() {
    setSavingBusiness(true);
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(business),
    });
    setSavingBusiness(false);
    if (!res.ok) {
      toast.error("Couldn't save your changes.");
      return;
    }
    const data = await res.json();
    setProfile(data.profile);
    toast.success("Your changes have been saved.");
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Account Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your personal, business and security details.</p>
      </div>

      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="flex w-full flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger value="personal" className="min-h-[40px]">Personal Details</TabsTrigger>
          <TabsTrigger value="business" className="min-h-[40px]">Business Details</TabsTrigger>
          <TabsTrigger value="notifications" className="min-h-[40px]">Notifications</TabsTrigger>
          <TabsTrigger value="security" className="min-h-[40px]">Security</TabsTrigger>
          <TabsTrigger value="connected" className="min-h-[40px]">Connected Services</TabsTrigger>
        </TabsList>

        <TabsContent value="personal" className="mt-6">
          <Card className="p-5 md:p-6 space-y-5">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><User className="h-5 w-5 text-[var(--navy)]" /> Personal Details</h2>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-[var(--navy)] text-white text-lg font-medium">{initials}</AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm" className="min-h-[40px]" disabled>Upload Photo</Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full name</Label>
                <Input value={personal.name} onChange={(e) => setPersonal((p) => ({ ...p, name: e.target.value }))} className="h-12" />
              </div>
              <div className="space-y-1.5">
                <Label>Email address</Label>
                <Input type="email" value={profile?.email ?? ""} disabled className="h-12" />
              </div>
              <div className="space-y-1.5">
                <Label>Phone number</Label>
                <Input value={personal.phone} onChange={(e) => setPersonal((p) => ({ ...p, phone: e.target.value }))} className="h-12" />
              </div>
            </div>
            <Button
              onClick={savePersonal}
              disabled={savingPersonal}
              className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
            >
              {savingPersonal ? "Saving…" : "Save Changes"}
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="mt-6">
          <Card className="p-5 md:p-6 space-y-5">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><Building2 className="h-5 w-5 text-[var(--navy)]" /> Business Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <CompanySearchInput
                  label="Business / trading name"
                  value={business.businessName}
                  onChange={(v) => setBusiness((b) => ({ ...b, businessName: v }))}
                  onSelectCompany={(c) =>
                    setBusiness((b) => ({
                      ...b,
                      businessName: c.title,
                      companyNumber: c.companyNumber,
                      businessAddress: c.addressSnippet || b.businessAddress,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Business type</Label>
                <Select
                  value={business.businessType}
                  onValueChange={(v) => setBusiness((b) => ({ ...b, businessType: v }))}
                >
                  <SelectTrigger className="h-12 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SOLE_TRADER">Sole Trader</SelectItem>
                    <SelectItem value="LIMITED_COMPANY">Limited Company</SelectItem>
                    <SelectItem value="LANDLORD">Landlord</SelectItem>
                    <SelectItem value="PARTNERSHIP">Partnership</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>UTR number</Label>
                <Input
                  value={business.utrNumber}
                  onChange={(e) => setBusiness((b) => ({ ...b, utrNumber: e.target.value }))}
                  placeholder="e.g. 1234567890"
                  className="h-12 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label>VAT registration number</Label>
                <Input
                  value={business.vatNumber}
                  onChange={(e) => setBusiness((b) => ({ ...b, vatNumber: e.target.value }))}
                  placeholder="e.g. GB123456789"
                  className="h-12 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Company registration number</Label>
                <Input
                  value={business.companyNumber}
                  onChange={(e) => setBusiness((b) => ({ ...b, companyNumber: e.target.value }))}
                  placeholder="e.g. 12345678"
                  className="h-12 font-mono"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Business address</Label>
                <Input
                  value={business.businessAddress}
                  onChange={(e) => setBusiness((b) => ({ ...b, businessAddress: e.target.value }))}
                  className="h-12"
                />
              </div>
            </div>
            <Button
              onClick={saveBusiness}
              disabled={savingBusiness}
              className="min-h-[48px] rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
            >
              {savingBusiness ? "Saving…" : "Save Changes"}
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Card className="p-5 md:p-6 space-y-5">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><Bell className="h-5 w-5 text-[var(--navy)]" /> Notifications</h2>
            <div className="space-y-3">
              {[
                { label: "Email reminders: 30 days before deadline", checked: reminder30, set: setReminder30 },
                { label: "Email reminders: 7 days before deadline", checked: reminder7, set: setReminder7 },
                { label: "Email reminders: 1 day before deadline", checked: reminder1, set: setReminder1 },
                { label: "Submission confirmation emails", checked: confirmEmails, set: setConfirmEmails },
                { label: "TaxCorn news and tips", checked: newsEmails, set: setNewsEmails },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                  <span className="text-sm">{item.label}</span>
                  <Switch checked={item.checked} onCheckedChange={item.set} />
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              These preferences aren&apos;t saved to your account yet - coming soon.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6 space-y-6">
          <Card className="p-5 md:p-6 space-y-5">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-[var(--navy)]" /> Change Password</h2>
            <ChangePasswordForm />
          </Card>

          <Card className="p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
              <div>
                <p className="text-sm font-medium">Two-factor authentication</p>
                <p className="text-xs text-muted-foreground mt-0.5">Coming soon.</p>
              </div>
              <Switch checked={twoFactor} onCheckedChange={setTwoFactor} disabled />
            </div>
            {profile && (
              <p className="text-xs text-muted-foreground">
                Member since {new Date(profile.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="connected" className="mt-6">
          <Card className="p-5 md:p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold flex items-center gap-2"><Link2 className="h-5 w-5 text-[var(--navy)]" /> Connected Services</h2>
            <div className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium">HMRC Government Gateway</p>
                <p className="text-xs text-muted-foreground mt-0.5">Manage your HMRC connection and permissions.</p>
              </div>
              <Button asChild variant="outline" size="sm" className="min-h-[40px]">
                <a href="/dashboard/connect-hmrc">Manage</a>
              </Button>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium">Google Account</p>
                <p className="text-xs text-muted-foreground mt-0.5">Not connected</p>
              </div>
              <Button variant="outline" size="sm" className="min-h-[40px]" disabled>
                Coming soon
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {!profile && (
        <p className="text-sm text-muted-foreground" role="status">
          Loading account details…
        </p>
      )}
    </div>
  );
}
