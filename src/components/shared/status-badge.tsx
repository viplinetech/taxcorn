import { cn } from "@/lib/utils";

export type Status =
  | "Open"
  | "Submitted"
  | "Overdue"
  | "Draft Saved"
  | "Processing"
  | "Accepted"
  | "Rejected"
  | "Due Soon"
  | "Paid";

const styles: Record<Status, string> = {
  Open: "bg-blue-50 text-blue-700 border-blue-200",
  Submitted: "bg-[var(--forest)]/10 text-[var(--forest)] border-[var(--forest)]/30",
  Accepted: "bg-[var(--forest)]/10 text-[var(--forest)] border-[var(--forest)]/30",
  Paid: "bg-[var(--forest)]/10 text-[var(--forest)] border-[var(--forest)]/30",
  Overdue: "bg-red-50 text-[#B91C1C] border-red-200",
  Rejected: "bg-red-50 text-[#B91C1C] border-red-200",
  "Draft Saved": "bg-gray-100 text-gray-600 border-gray-200",
  Processing: "bg-amber-50 text-amber-700 border-amber-200 animate-pulse",
  "Due Soon": "bg-amber-50 text-amber-700 border-amber-200",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        styles[status] ?? "bg-gray-100 text-gray-600 border-gray-200",
        className
      )}
    >
      {status}
    </span>
  );
}
