import { prisma } from "@/lib/prisma";

/**
 * Writes one row to the AuditLog table. This model existed in the schema before but
 * nothing ever called it - every action shown in /taxcornbackoffice/audit-log traces back
 * to a call here. Never await-block a user-facing action on this; callers should fire
 * it and not let a logging failure break the underlying request.
 */
export async function logAudit(params: {
  userId: string;
  action: string;
  endpoint: string;
  responseCode: number;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({ data: params });
  } catch {
    // Logging must never take down the request it's describing.
  }
}

const ARCHIVE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Permanently deletes archived audit log entries older than 30 days. Archiving is a
 * countdown to deletion, not long-term storage - this is what actually enforces that.
 * Called opportunistically whenever /taxcornbackoffice/audit-log loads (cheap, keeps
 * this working with zero infra setup) and is also safe to call from a real cron job
 * once one exists for the production deployment.
 */
export async function purgeExpiredAuditLogs() {
  const cutoff = new Date(Date.now() - ARCHIVE_RETENTION_MS);
  try {
    const { count } = await prisma.auditLog.deleteMany({
      where: { archivedAt: { not: null, lt: cutoff } },
    });
    return count;
  } catch {
    return 0;
  }
}
