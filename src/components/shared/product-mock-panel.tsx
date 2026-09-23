"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

const ROWS = [
  { label: "VAT", value: "Due 31 Jul 2026", tone: "teal" },
  { label: "Income Tax", value: "Update 07 Aug 2026", tone: "link" },
  { label: "Corporation Tax", value: "Due 01 Oct 2026", tone: "forest" },
] as const;

export function ProductMockPanel() {
  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-border bg-navy px-5 py-3.5">
        <span className="text-sm font-semibold text-white">Overview</span>
        <span className="pulse-dot flex h-2 w-2 rounded-full bg-emerald" aria-hidden="true" />
      </div>
      <div className="space-y-3 p-5">
        {ROWS.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, x: 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
            className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  row.tone === "teal" ? "bg-teal" : row.tone === "link" ? "bg-[var(--link)]" : "bg-forest"
                }`}
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-navy dark:text-white">{row.label}</span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">{row.value}</span>
          </motion.div>
        ))}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex items-center gap-2 rounded-xl bg-forest/10 px-4 py-3 text-sm font-medium text-forest"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Everything looks good
        </motion.div>
      </div>
    </motion.div>
  );
}
