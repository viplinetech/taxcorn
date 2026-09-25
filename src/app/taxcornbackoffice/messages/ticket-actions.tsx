"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ResolveTicketButton({ id, status }: { id: string; status: "OPEN" | "RESOLVED" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const res = await fetch(`/api/staff/support/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: status === "OPEN" ? "RESOLVED" : "OPEN" }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error("Couldn't update ticket.");
      return;
    }
    toast.success(status === "OPEN" ? "Marked resolved." : "Reopened.");
    router.refresh();
  }

  return (
    <Button variant="outline" size="sm" onClick={toggle} disabled={loading} className="min-h-[36px]">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : status === "OPEN" ? "Mark resolved" : "Reopen"}
    </Button>
  );
}
