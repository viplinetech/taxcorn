import { prisma } from "@/lib/prisma";
import { purgeExpiredAuditLogs } from "@/lib/audit";
import { AuditLogTable, type AuditLogRow } from "./audit-log-table";

export default async function StaffConsoleAuditLog({
  searchParams,
}: {
  searchParams: Promise<{ archived?: string }>;
}) {
  // Opportunistic purge: runs on every page load rather than requiring a cron job to
  // exist for this to work at all. Cheap (deletes nothing most of the time) and safe
  // to also wire up to a real scheduled job once one exists for the production deploy.
  await purgeExpiredAuditLogs();

  const viewingArchived = (await searchParams).archived === "1";

  const logs = await prisma.auditLog.findMany({
    where: viewingArchived ? { archivedAt: { not: null } } : { archivedAt: null },
    select: {
      id: true,
      action: true,
      endpoint: true,
      responseCode: true,
      timestamp: true,
      ipAddress: true,
      archivedAt: true,
      user: { select: { email: true } },
    },
    orderBy: { timestamp: "desc" },
    take: 100,
  });

  const rows: AuditLogRow[] = logs.map((l) => ({
    id: l.id,
    action: l.action,
    endpoint: l.endpoint,
    responseCode: l.responseCode,
    timestamp: l.timestamp.toISOString(),
    ipAddress: l.ipAddress,
    archivedAt: l.archivedAt?.toISOString() ?? null,
    userEmail: l.user.email,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Audit log</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every authentication and HMRC-facing action is recorded here for compliance and incident review.
        </p>
      </div>
      <AuditLogTable logs={rows} viewingArchived={viewingArchived} />
    </div>
  );
}
