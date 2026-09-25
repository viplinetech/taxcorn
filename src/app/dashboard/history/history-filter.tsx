"use client";

import { useMemo, useState } from "react";
import { Download, FolderClock, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge, type Status } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatDate } from "@/lib/format";

export type FilingType = "VAT" | "Income Tax" | "Self Assessment" | "Corporation Tax";

export type FilingRow = {
  id: string;
  type: FilingType;
  period: string;
  status: Status;
  hmrcReference: string | null;
  date: string;
  receiptUrl: string | null;
};

const filters: ("All" | FilingType)[] = ["All", "VAT", "Income Tax", "Self Assessment", "Corporation Tax"];

export function HistoryFilter({ rows }: { rows: FilingRow[] }) {
  const [filter, setFilter] = useState<"All" | FilingType>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return rows.filter((f) => {
      const matchesType = filter === "All" || f.type === filter;
      const matchesSearch = (f.hmrcReference ?? "").toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [rows, filter, search]);

  return (
    <>
      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${
                filter === f ? "border-transparent bg-brand-gradient text-white shadow-sm" : "border-border text-muted-foreground hover:border-[var(--teal)]/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by reference…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
      </Card>

      <Card className="rounded-2xl p-5 shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderClock}
            headline="Your filing history will appear here after your first submission"
            subtext="Once you submit a VAT, Income Tax, Self Assessment or Corporation Tax return, it will show up here with full details."
          />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th className="pb-2 font-medium">Date Submitted</th>
                    <th className="pb-2 font-medium">Tax Type</th>
                    <th className="pb-2 font-medium">Period</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Reference</th>
                    <th className="pb-2 font-medium text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((f) => (
                    <tr key={f.id} className="border-b border-border last:border-0">
                      <td className="py-3.5 pr-3 font-mono">{formatDate(f.date)}</td>
                      <td className="py-3.5 pr-3">{f.type}</td>
                      <td className="py-3.5 pr-3">{f.period}</td>
                      <td className="py-3.5 pr-3"><StatusBadge status={f.status} /></td>
                      <td className="py-3.5 pr-3 font-mono">{f.hmrcReference ?? "—"}</td>
                      <td className="py-3.5 text-right">
                        {f.receiptUrl ? (
                          <Button variant="outline" size="sm" className="min-h-[40px] gap-1.5" asChild>
                            <a href={f.receiptUrl} target="_blank" rel="noreferrer">
                              <Download className="h-3.5 w-3.5" /> PDF
                            </a>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden space-y-3">
              {filtered.map((f) => (
                <div key={f.id} className="rounded-lg border border-border p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{f.type}: {f.period}</p>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">Ref {f.hmrcReference ?? "—"}</p>
                  <p className="text-xs text-muted-foreground font-mono">Submitted {formatDate(f.date)}</p>
                  {f.receiptUrl && (
                    <Button variant="outline" size="sm" className="mt-2 min-h-[44px] w-full gap-1.5" asChild>
                      <a href={f.receiptUrl} target="_blank" rel="noreferrer">
                        <Download className="h-3.5 w-3.5" /> Download Receipt
                      </a>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>
    </>
  );
}
