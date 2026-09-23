"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CompanySearchResult } from "@/lib/companies-house";

export function CompanySearchInput({
  value,
  onChange,
  onSelectCompany,
  label = "Company name",
}: {
  value: string;
  onChange: (value: string) => void;
  onSelectCompany: (company: CompanySearchResult) => void;
  label?: string;
}) {
  const [results, setResults] = useState<CompanySearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleChange(next: string) {
    onChange(next);
    setOpen(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (next.trim().length < 2) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/companies-house/search?q=${encodeURIComponent(next)}`);
        const data = await res.json();
        if (!res.ok) {
          setUnavailable(true);
          setResults([]);
        } else {
          setUnavailable(false);
          setResults(data.results ?? []);
        }
      } catch {
        setUnavailable(true);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <Label>{label}</Label>
      <div className="relative">
        <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="Start typing your company name…"
          className="h-12 pl-9"
          autoComplete="off"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
      </div>

      {open && (results.length > 0 || unavailable) && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
          {unavailable ? (
            <p className="p-3 text-xs text-muted-foreground">
              Company search isn&apos;t available right now. You can still type your company name and number manually.
            </p>
          ) : (
            <ul className="max-h-64 overflow-y-auto">
              {results.map((c) => (
                <li key={c.companyNumber}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCompany(c);
                      setOpen(false);
                    }}
                    className="flex w-full flex-col gap-0.5 px-3 py-2.5 text-left text-sm hover:bg-muted"
                  >
                    <span className="font-medium text-foreground">{c.title}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {c.companyNumber} · {c.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
