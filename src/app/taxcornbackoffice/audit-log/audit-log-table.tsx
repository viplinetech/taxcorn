"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive, ArchiveRestore } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export interface AuditLogRow {
  id: string;
  action: string;
  endpoint: string;
  responseCode: number;
  timestamp: string;
  ipAddress: string | null;
  archivedAt: string | null;
  userEmail: string;
}

const RETENTION_DAYS = 30;

function daysUntilPurge(archivedAt: string): number {
  const purgeAt = new Date(archivedAt).getTime() + RETENTION_DAYS * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((purgeAt - Date.now()) / (24 * 60 * 60 * 1000)));
}

export function AuditLogTable({ logs, viewingArchived }: { logs: AuditLogRow[]; viewingArchived: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const allSelected = logs.length > 0 && selected.size === logs.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(logs.map((l) => l.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function handleAction(method: "POST" | "DELETE") {
    if (selected.size === 0) return;
    setBusy(true);
    const res = await fetch("/api/staff/audit-log/archive", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selected) }),
    });
    setBusy(false);
    if (!res.ok) {
      toast.error("That didn't go through. Please try again.");
      return;
    }
    toast.success(method === "POST" ? `Archived ${selected.size} ${selected.size === 1 ? "entry" : "entries"}.` : `Restored ${selected.size} ${selected.size === 1 ? "entry" : "entries"}.`);
    setSelected(new Set());
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button
            variant={viewingArchived ? "outline" : "default"}
            size="sm"
            onClick={() => router.push("/taxcornbackoffice/audit-log")}
            className="rounded-full"
          >
            Active
          </Button>
          <Button
            variant={viewingArchived ? "default" : "outline"}
            size="sm"
            onClick={() => router.push("/taxcornbackoffice/audit-log?archived=1")}
            className="rounded-full"
          >
            Archived
          </Button>
        </div>
        {selected.size > 0 && (
          <Button
            size="sm"
            disabled={busy}
            onClick={() => handleAction(viewingArchived ? "DELETE" : "POST")}
            className="gap-1.5 rounded-full bg-brand-gradient text-white shadow-brand"
          >
            {viewingArchived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
            {viewingArchived ? "Restore" : "Archive"} {selected.size} selected
          </Button>
        )}
      </div>

      {viewingArchived && logs.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Archived entries are permanently deleted {RETENTION_DAYS} days after archiving.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-3 w-10">
                <Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label="Select all" />
              </th>
              <th className="p-3">Time</th>
              <th className="p-3">User</th>
              <th className="p-3">Action</th>
              <th className="p-3">Endpoint</th>
              <th className="p-3">Status</th>
              <th className="p-3">IP</th>
              {viewingArchived && <th className="p-3">Purges in</th>}
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-border/50 last:border-0">
                <td className="p-3">
                  <Checkbox checked={selected.has(l.id)} onCheckedChange={() => toggleOne(l.id)} aria-label={`Select ${l.action}`} />
                </td>
                <td className="p-3 text-muted-foreground">{new Date(l.timestamp).toLocaleString("en-GB")}</td>
                <td className="p-3">{l.userEmail}</td>
                <td className="p-3 font-medium">{l.action}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{l.endpoint}</td>
                <td className="p-3">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs ${
                      l.responseCode >= 400 ? "border-destructive/30 text-destructive" : "border-[var(--forest)]/30 text-[var(--forest)]"
                    }`}
                  >
                    {l.responseCode}
                  </span>
                </td>
                <td className="p-3 font-mono text-xs text-muted-foreground/70">{l.ipAddress ?? "—"}</td>
                {viewingArchived && (
                  <td className="p-3 text-xs text-muted-foreground">{l.archivedAt ? daysUntilPurge(l.archivedAt) : "—"} days</td>
                )}
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={viewingArchived ? 8 : 7} className="p-6 text-center text-muted-foreground/70">
                  {viewingArchived ? "Nothing archived." : "No activity recorded yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
