"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  Lock,
  Unlink,
  CheckCircle2,
  KeyRound,
  Eye,
  Fingerprint,
  Info,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import { formatDate } from "@/lib/format";

const steps = [
  {
    n: 1,
    title: "Click \"Connect to HMRC\"",
    desc: "You'll be taken securely to the official HMRC Government Gateway sign-in page.",
  },
  {
    n: 2,
    title: "Sign in with your Government Gateway details",
    desc: "Use the same User ID and password you use on the HMRC website.",
  },
  {
    n: 3,
    title: "Approve TaxCorn's access",
    desc: "HMRC will show exactly what we're asking to access, and you approve or deny it.",
  },
  {
    n: 4,
    title: "You're connected",
    desc: "You'll be redirected back here and can start filing straight away.",
  },
];

type Connection = {
  connectedAt: string;
  governmentGatewayId: string;
  lastSyncedAt: string | null;
  isActive: boolean;
};

function maskGatewayId(id: string) {
  return id.length <= 4 ? id : `••••••${id.slice(-4)}`;
}

export default function ConnectHMRCPage() {
  const [connection, setConnection] = useState<Connection | null | undefined>(undefined);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const hmrcLive = process.env.NEXT_PUBLIC_HMRC_LIVE === "true";

  useEffect(() => {
    fetch("/api/hmrc/connection")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setConnection(data?.connection ?? null));
  }, []);

  async function handleDisconnect() {
    setDisconnecting(true);
    const res = await fetch("/api/hmrc/connection", { method: "DELETE" });
    setDisconnecting(false);
    setDisconnectOpen(false);
    if (!res.ok) {
      toast.error("Couldn't disconnect your HMRC account. Please try again.");
      return;
    }
    setConnection(null);
    toast.success("HMRC account disconnected. You can reconnect at any time.");
  }

  function handleConnectClick() {
    if (hmrcLive) {
      window.location.href = "/api/hmrc/oauth/authorize";
    } else {
      toast.info("Live HMRC connection isn't set up on this account yet.");
    }
  }

  if (connection === undefined) {
    return <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
          Connect Your HMRC Account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Link your Government Gateway account to file directly with HMRC.
        </p>
        <div className="mt-3 flex items-start gap-1.5">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            This connects VAT and Income Tax. Corporation Tax (CT600) doesn&apos;t use this
            connection - it&apos;s filed with your Government Gateway details directly on the{" "}
            <a href="/dashboard/corporation-tax" className="underline hover:text-foreground">
              Corporation Tax filing page
            </a>
            .
          </p>
        </div>
      </div>

      {connection ? (
        <Card className="rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient shadow-brand">
              <CheckCircle2 className="h-6 w-6 text-white" />
            </span>
            <div>
              <span className="inline-flex items-center rounded-full border border-[var(--forest)]/30 bg-[var(--forest)]/10 px-2.5 py-0.5 text-xs font-medium text-[var(--forest)]">
                {connection.isActive ? "Connected" : "Inactive"}
              </span>
              <p className="mt-1 text-sm text-muted-foreground">Connected on {formatDate(connection.connectedAt)}</p>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Government Gateway User ID</dt>
              <dd className="mt-1 font-mono">{maskGatewayId(connection.governmentGatewayId)}</dd>
            </div>
            <div className="rounded-xl border border-border p-3">
              <dt className="text-xs text-muted-foreground">Last synced</dt>
              <dd className="mt-1">{connection.lastSyncedAt ? formatDate(connection.lastSyncedAt) : "Not yet synced"}</dd>
            </div>
            <div className="rounded-xl border border-border p-3 sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Connection status</dt>
              <dd className={`mt-1 font-medium ${connection.isActive ? "text-[var(--forest)]" : "text-muted-foreground"}`}>
                {connection.isActive ? "Active" : "Inactive"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="min-h-[48px] gap-2 rounded-full border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              onClick={() => setDisconnectOpen(true)}
            >
              <Unlink className="h-4 w-4" /> Disconnect HMRC Account
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {!hmrcLive && (
            <Card className="rounded-2xl border-[var(--info)]/30 bg-[var(--info)]/5 p-4">
              <p className="text-sm text-[var(--info)]">
                Live HMRC connection isn&apos;t set up on this account yet. The steps below show how it will work once it is.
              </p>
            </Card>
          )}
          <Card className="rounded-2xl p-6 shadow-sm">
            <h2 className="font-heading text-lg font-semibold mb-4">How it works</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {steps.map((s) => (
                <div key={s.n} className="flex gap-3 rounded-xl border border-border p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-gradient font-mono text-sm font-semibold text-white">
                    {s.n}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{s.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button
              className="mt-6 min-h-[48px] w-full sm:w-auto gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
              onClick={handleConnectClick}
            >
              <Lock className="h-4 w-4" /> Connect to HMRC
            </Button>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="rounded-2xl p-5 shadow-sm">
              <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--forest)]" /> What we can access
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Your VAT and Income Tax obligations</li>
                <li>• Ability to submit returns on your behalf</li>
                <li>• Your VAT registration and liability details</li>
              </ul>
            </Card>
            <Card className="rounded-2xl p-5 shadow-sm">
              <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-rose-600" /> What we cannot access
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Your Government Gateway password: never seen or stored</li>
                <li>• Other HMRC services you haven&apos;t authorised</li>
                <li>• Your bank account details</li>
              </ul>
            </Card>
          </div>

          <Card className="rounded-2xl p-5 shadow-sm">
            <h3 className="font-heading text-base font-semibold mb-3 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--navy)] dark:text-[var(--teal)]" /> Your security, explained simply
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 text-sm text-muted-foreground">
              <p>
                We never see or store your Government Gateway password. Authentication happens
                entirely on HMRC&apos;s own site, and you can revoke our access at any time from
                your HMRC account or from this page.
              </p>
              <div className="flex gap-2">
                <Fingerprint className="h-4 w-4 shrink-0 mt-0.5 text-[var(--navy)] dark:text-[var(--teal)]" />
                <p>
                  Every request we send to HMRC includes fraud-prevention headers: technical
                  details like your device type and browser, which HMRC requires to keep the
                  connection secure and detect suspicious activity. This is standard for all MTD
                  software and never includes anything personally identifying beyond what HMRC
                  itself requires.
                </p>
              </div>
            </div>
          </Card>
        </>
      )}

      <ConfirmationModal
        open={disconnectOpen}
        onOpenChange={setDisconnectOpen}
        title="Disconnect your HMRC account?"
        description="You won't be able to submit VAT or Income Tax returns until you reconnect. Any draft returns will be saved. This does not affect your HMRC records."
        confirmLabel="Disconnect"
        variant="destructive"
        loading={disconnecting}
        onConfirm={handleDisconnect}
      />
    </div>
  );
}
