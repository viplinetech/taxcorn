"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Lock, ShieldCheck, Unlink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmationModal } from "@/components/shared/confirmation-modal";
import type { HmrcConnection } from "@/lib/use-hmrc-connection";

export function HmrcConnectionGate({
  connection,
  onDisconnected,
}: {
  connection: HmrcConnection;
  onDisconnected: () => void;
}) {
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const isConnected = !!connection?.isActive;

  async function handleDisconnect() {
    setDisconnecting(true);
    const res = await fetch("/api/hmrc/connection", { method: "DELETE" });
    setDisconnecting(false);
    setDisconnectOpen(false);
    if (!res.ok) {
      toast.error("Couldn't disconnect your HMRC account. Please try again.");
      return;
    }
    onDisconnected();
    toast.success("HMRC account disconnected. Reconnect to submit this return.");
  }

  if (isConnected) {
    return (
      <Card className="rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--forest)]/10">
            <CheckCircle2 className="h-5 w-5 text-[var(--forest)]" />
          </span>
          <div>
            <p className="text-sm font-medium">Connected to HMRC</p>
            <p className="text-xs text-muted-foreground">Ready to submit on your behalf.</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="min-h-[40px] gap-1.5 border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          onClick={() => setDisconnectOpen(true)}
        >
          <Unlink className="h-3.5 w-3.5" /> Disconnect
        </Button>

        <ConfirmationModal
          open={disconnectOpen}
          onOpenChange={setDisconnectOpen}
          title="Disconnect your HMRC account?"
          description="You won't be able to submit this return until you reconnect."
          confirmLabel="Disconnect"
          variant="destructive"
          loading={disconnecting}
          onConfirm={handleDisconnect}
        />
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-[var(--info)]/30 bg-[var(--info)]/5 p-5 space-y-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient shadow-brand">
          <Lock className="h-5 w-5 text-white" />
        </span>
        <div>
          <p className="text-sm font-medium">Connect to HMRC to submit this return</p>
          <p className="text-xs text-muted-foreground">Required before this return can be submitted.</p>
        </div>
      </div>
      <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5" /> Your login happens on HMRC&apos;s own site and never
        touches TaxCorn&apos;s servers.
      </p>
      <Button
        onClick={() => (window.location.href = "/api/hmrc/oauth/authorize")}
        className="min-h-[44px] w-full sm:w-auto gap-2 rounded-full bg-brand-gradient text-white shadow-brand transition-brand hover:scale-[1.02] hover:brightness-105"
      >
        <Lock className="h-4 w-4" /> Authorize Now
      </Button>
    </Card>
  );
}
