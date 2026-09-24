import { prisma } from "@/lib/prisma";

export default async function MessagesPage() {
  const [messages, subscriberCount] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.newsletterSubscriber.count({ where: { active: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">Contact form submissions and newsletter signups.</p>
      </div>

      <div className="rounded-2xl border border-border bg-muted/30 p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Newsletter subscribers</p>
        <p className="mt-2 text-3xl font-bold">{subscriberCount}</p>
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
