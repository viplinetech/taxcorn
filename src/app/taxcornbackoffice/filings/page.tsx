import { prisma } from "@/lib/prisma";

export default async function StaffConsoleFilings() {
  const [vatReturns, incomeTaxSubmissions, selfAssessments, ct600s, companiesHouseFilings] = await Promise.all([
    prisma.vATReturn.findMany({
      select: {
        id: true,
        status: true,
        hmrcReference: true,
        submittedAt: true,
        user: { select: { email: true, businessName: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    }),
    prisma.incomeTaxSubmission.findMany({
      select: {
        id: true,
        taxYear: true,
        quarter: true,
        status: true,
        hmrcReference: true,
        submittedAt: true,
        user: { select: { email: true, businessName: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    }),
    prisma.selfAssessmentReturn.findMany({
      select: {
        id: true,
        taxYear: true,
        taxDue: true,
        status: true,
        hmrcReference: true,
        submittedAt: true,
        user: { select: { email: true, businessName: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    }),
    prisma.cT600Filing.findMany({
      select: {
        id: true,
        companyName: true,
        status: true,
        hmrcReference: true,
        submittedAt: true,
        user: { select: { email: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    }),
    prisma.companiesHouseFiling.findMany({
      select: {
        id: true,
        companyNumber: true,
        status: true,
        reference: true,
        submittedAt: true,
        user: { select: { email: true } },
      },
      orderBy: { id: "desc" },
      take: 30,
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Filings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Recent submissions across VAT, Income Tax, Self Assessment, Corporation Tax and Companies House.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">VAT returns</h2>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3">Business</th>
                <th className="p-3">Status</th>
                <th className="p-3">HMRC reference</th>
                <th className="p-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {vatReturns.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{r.user.businessName ?? r.user.email}</td>
                  <td className="p-3"><StatusPill status={r.status} /></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.hmrcReference ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                </tr>
              ))}
              {vatReturns.length === 0 && (
                <tr><td colSpan={4} className="p-6 text-center text-muted-foreground/70">No VAT returns yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Income Tax (MTD)</h2>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3">Business</th>
                <th className="p-3">Period</th>
                <th className="p-3">Status</th>
                <th className="p-3">HMRC reference</th>
                <th className="p-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {incomeTaxSubmissions.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{r.user.businessName ?? r.user.email}</td>
                  <td className="p-3 text-muted-foreground">{r.taxYear} Q{r.quarter}</td>
                  <td className="p-3"><StatusPill status={r.status} /></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.hmrcReference ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                </tr>
              ))}
              {incomeTaxSubmissions.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground/70">No Income Tax submissions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Self Assessment (SA100)</h2>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3">Business</th>
                <th className="p-3">Tax year</th>
                <th className="p-3">Status</th>
                <th className="p-3">HMRC reference</th>
                <th className="p-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {selfAssessments.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{r.user.businessName ?? r.user.email}</td>
                  <td className="p-3 text-muted-foreground">{r.taxYear}</td>
                  <td className="p-3"><StatusPill status={r.status} /></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.hmrcReference ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                </tr>
              ))}
              {selfAssessments.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground/70">No Self Assessment returns yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Corporation Tax (CT600)</h2>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3">Company</th>
                <th className="p-3">Status</th>
                <th className="p-3">HMRC reference</th>
                <th className="p-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {ct600s.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{r.companyName}</td>
                  <td className="p-3"><StatusPill status={r.status} /></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.hmrcReference ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                </tr>
              ))}
              {ct600s.length === 0 && (
                <tr><td colSpan={4} className="p-6 text-center text-muted-foreground/70">No CT600 filings yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Companies House (Confirmation Statements)</h2>
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3">User</th>
                <th className="p-3">Company number</th>
                <th className="p-3">Status</th>
                <th className="p-3">Reference</th>
                <th className="p-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {companiesHouseFilings.map((r) => (
                <tr key={r.id} className="border-b border-border/50 last:border-0">
                  <td className="p-3">{r.user.email}</td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.companyNumber}</td>
                  <td className="p-3"><StatusPill status={r.status} /></td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">{r.reference ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.submittedAt?.toLocaleDateString("en-GB") ?? "—"}</td>
                </tr>
              ))}
              {companiesHouseFilings.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-muted-foreground/70">No Companies House filings yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status === "ACCEPTED" ? "text-[var(--forest)] border-[var(--forest)]/30" :
    status === "REJECTED" ? "text-destructive border-destructive/30" :
    status === "SUBMITTED" || status === "PROCESSING" ? "text-[var(--teal)] border-[var(--teal)]/30" :
    "text-muted-foreground border-border";
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${tone}`}>{status}</span>;
}
