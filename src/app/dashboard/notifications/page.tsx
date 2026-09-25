"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { relativeTime } from "@/lib/format";

type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  actionUrl: string | null;
  createdAt: string;
};

const filters = ["All", "Unread", "deadline", "submission", "system"] as const;
const filterLabels: Record<string, string> = {
  All: "All",
  Unread: "Unread",
  deadline: "Deadlines",
  submission: "Submissions",
  system: "System",
};

const typeIcon: Record<string, typeof Bell> = {
  deadline: Bell,
  submission: CheckCircle2,
  action: AlertTriangle,
  system: Info,
};

const typeColor: Record<string, string> = {
  deadline: "text-amber-600 bg-amber-50",
  submission: "text-[var(--forest)] bg-[var(--forest)]/10",
  action: "text-[#B91C1C] bg-red-50",
  system: "text-[var(--navy)] bg-[var(--navy)]/5",
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setItems(data?.notifications ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((n) => {
    if (filter === "All") return true;
    if (filter === "Unread") return !n.isRead;
    return n.type === filter;
  });

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">Stay on top of deadlines, submissions and system updates.</p>
        </div>
        <Button variant="outline" size="sm" className="min-h-[40px]" onClick={markAllRead} disabled={loading}>
          Mark all as read
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${
              filter === f ? "border-transparent bg-brand-gradient text-white shadow-sm" : "border-border text-muted-foreground hover:border-[var(--teal)]/40"
            }`}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      <Card className="rounded-2xl p-5 shadow-sm">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Bell} headline="You're all caught up" subtext="New notifications about deadlines, submissions and account activity will appear here." />
        ) : (
          <ul className="space-y-3">
            {filtered.map((n) => {
              const Icon = typeIcon[n.type] ?? Info;
              return (
                <li key={n.id} className="flex gap-3 rounded-xl border border-border p-4">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${typeColor[n.type] ?? typeColor.system}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{n.title}</p>
                      {!n.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--navy)]" aria-label="Unread" />}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{relativeTime(n.createdAt)}</span>
                      {n.actionUrl && (
                        <Link href={n.actionUrl} className="text-xs font-medium text-[var(--navy)] hover:underline">
                          View
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
