import { prisma } from "@/lib/prisma";
import { ResolveTicketButton } from "./ticket-actions";

export default async function MessagesPage() {
  const [messages, subscriberCount, tickets] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.newsletterSubscriber.count({ where: { active: true } }),
    prisma.supportTicket.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 50,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);
  const openCount = tickets.filter((t) => t.status === "OPEN").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">Contact form submissions, newsletter signups and customer support tickets.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-muted/30 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Newsletter subscribers</p>
          <p className="mt-2 text-3xl font-bold">{subscriberCount}</p>
        </div>
        <div className="rounded-2xl border border-border bg-muted/30 p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Open support tickets</p>
          <p className="mt-2 text-3xl font-bold">{openCount}</p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Support tickets ({tickets.length})
        </h2>
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{t.subject}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        t.status === "OPEN" ? "bg-[var(--info)]/10 text-[var(--info)]" : "bg-[var(--forest)]/10 text-[var(--forest)]"
                      }`}
                    >
                      {t.status === "OPEN" ? "Open" : "Resolved"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t.user.name ?? t.user.email} &middot; {t.category}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-xs text-muted-foreground">{t.createdAt.toLocaleString("en-GB")}</p>
                  <ResolveTicketButton id={t.id} status={t.status} />
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/90">{t.description}</p>
            </div>
          ))}
          {tickets.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground/70">
              No support tickets yet.
            </p>
          )}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Contact form ({messages.length})
        </h2>
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{m.subject}</p>
                  <p className="text-sm text-muted-foreground">
                    {m.name} &lt;{m.email}&gt;
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">{m.createdAt.toLocaleString("en-GB")}</p>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/90">{m.message}</p>
            </div>
          ))}
          {messages.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground/70">
              No messages yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
