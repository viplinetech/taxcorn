import type { ReactNode } from "react";
import { PublicHeader } from "@/components/shared/public-header";
import { PublicFooter } from "@/components/shared/public-footer";

// Bump when any legal page's wording changes materially.
export const LEGAL_LAST_UPDATED = "31 October 2026";

export function LegalPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-heading text-3xl font-bold text-navy dark:text-white sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {LEGAL_LAST_UPDATED}</p>
          {intro && <p className="mt-6 text-base leading-relaxed text-foreground/90">{intro}</p>}
          <div className="mt-10 flex flex-col gap-10">{children}</div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}

// Shown once at the foot of every legal page. Not a disclaimer that the content is
// unreliable - it is a thorough, UK-specific draft - just an honest note that no
// in-house or AI-assisted drafting substitutes for a solicitor's sign-off before it is
// relied on in a dispute.
export function LegalReviewNotice() {
  return (
    <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground">
      This page was prepared to reflect how {" "}
      <span className="font-medium text-foreground">TaxCorn</span> actually operates and current UK law, including
      the UK GDPR, the Data Protection Act 2018, the Consumer Rights Act 2015 and the Consumer Contracts Regulations
      2013. It has not been reviewed by a practising solicitor. We recommend independent legal review before relying
      on it in a dispute, and we will update this page if that review calls for changes.
    </p>
  );
}

export function LegalSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-heading text-xl font-semibold text-navy dark:text-white">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-base leading-relaxed text-foreground/90 [&_a]:text-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
        {children}
      </div>
    </section>
  );
}
