"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, X } from "lucide-react";

const DISMISS_KEY = "dvt_hmrc_banner_dismissed_until";

export function HMRCConnectionBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const until = localStorage.getItem(DISMISS_KEY);
    if (until && Date.now() <= Number(until)) return;

    fetch("/api/hmrc/connection")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.connection?.isActive) setVisible(true);
      });
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--teal)]/40 bg-[var(--teal)]/15 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--teal)]" />
        <p className="text-sm font-medium text-[var(--navy)] truncate">
          Connect your HMRC account to enable tax filing:{" "}
          <Link href="/dashboard/connect-hmrc" className="underline underline-offset-2">
            connect now
          </Link>
        </p>
      </div>
      <button
        onClick={dismiss}
        aria-label="Dismiss for 24 hours"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--navy)]/60 hover:bg-[var(--navy)]/5 hover:text-[var(--navy)]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
