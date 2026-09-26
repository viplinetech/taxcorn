import { prisma } from "@/lib/prisma";
import { Users, Landmark, FileCheck2, AlertTriangle } from "lucide-react";
import { StatCard } from "./stat-card";
import { SignupsChart, FilingsStatusChart } from "./charts";

async function getOverviewStats() {
  const since14d = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [
    totalUsers,
    usersLast14d,
    activeHmrcConnections,
    filingsThisMonth,
    failedLogins,
    recentUsers,
    vatStatuses,
    ct600Statuses,
    itStatuses,
  ] = await Promise.all([
    // Staff (ADMIN/SUPPORT) accounts are excluded everywhere here - these numbers
    // describe customers, not the team running the platform.
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({ where: { role: "USER", createdAt: { gte: since14d } } }),
    prisma.hMRCConnection.count({ where: { isActive: true } }),
    prisma.vATReturn.count({ where: { submittedAt: { gte: startOfMonth } } }),
    prisma.auditLog.count({ where: { action: "LOGIN_FAILED", timestamp: { gte: since24h } } }),
    prisma.user.findMany({ where: { role: "USER", createdAt: { gte: since14d } }, select: { createdAt: true } }),
    prisma.vATReturn.groupBy({ by: ["status"], _count: true }),
    prisma.cT600Filing.groupBy({ by: ["status"], _count: true }),
    prisma.incomeTaxSubmission.groupBy({ by: ["status"], _count: true }),
  ]);

  // Bucket signups by day for the last 14 days, including days with zero.
  const buckets = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    buckets.set(d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), 0);
  }
  for (const u of recentUsers) {
    const key = u.createdAt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  const signupSeries = Array.from(buckets.entries()).map(([date, count]) => ({ date, count }));

  const statusTotals = new Map<string, number>();
  for (const group of [...vatStatuses, ...ct600Statuses, ...itStatuses]) {
    statusTotals.set(group.status, (statusTotals.get(group.status) ?? 0) + group._count);
  }
  const filingStatusSeries = Array.from(statusTotals.entries()).map(([status, count]) => ({ status, count }));

  return { totalUsers, usersLast14d, activeHmrcConnections, filingsThisMonth, failedLogins, signupSeries, filingStatusSeries };
}

export default async function StaffConsoleOverview() {
  const stats = await getOverviewStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Staff Console</h1>
        <p className="mt-1 text-sm text-muted-foreground">Operational overview. All actions here are written to the audit log.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total users"
          value={stats.totalUsers}
          accent="teal"
          trend={{ value: stats.usersLast14d, label: "new in last 14 days" }}
        />
        <StatCard icon={Landmark} label="Active HMRC connections" value={stats.activeHmrcConnections} accent="link" />
        <StatCard icon={FileCheck2} label="Filings this month" value={stats.filingsThisMonth} accent="forest" />
        <StatCard
          icon={AlertTriangle}
          label="Failed logins (24h)"
          value={stats.failedLogins}
          accent="coral"
          alert={stats.failedLogins > 5}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-3">
          <h2 className="text-sm font-semibold text-foreground/90">New users, last 14 days</h2>
          <div className="mt-2">
            <SignupsChart data={stats.signupSeries} />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-foreground/90">Filings by status</h2>
          <div className="mt-2">
            <FilingsStatusChart data={stats.filingStatusSeries} />
          </div>
        </div>
      </div>
    </div>
  );
}
