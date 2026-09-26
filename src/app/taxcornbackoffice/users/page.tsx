import { prisma } from "@/lib/prisma";

export default async function StaffConsoleUsers() {
  // Deliberately select only what staff need to see - never passwordHash, never
  // HMRC tokens (those stay encrypted and are never surfaced in any UI, staff included).
  // Also excludes staff accounts themselves (ADMIN/SUPPORT) - this list is customers only.
  const users = await prisma.user.findMany({
    where: { role: "USER" },
    select: {
      id: true,
      email: true,
      name: true,
      businessName: true,
      role: true,
      onboardingComplete: true,
      createdAt: true,
      hmrcConnection: { select: { isActive: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">Most recent 50. Passwords and HMRC tokens are never shown here.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Business</th>
              <th className="p-3">Role</th>
              <th className="p-3">HMRC</th>
              <th className="p-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/50 last:border-0">
                <td className="p-3 font-medium">{u.name ?? "-"}</td>
                <td className="p-3 text-foreground/80">{u.email}</td>
                <td className="p-3 text-foreground/80">{u.businessName ?? "-"}</td>
                <td className="p-3">
                  <span className="rounded-full border border-border px-2 py-0.5 text-xs">{u.role}</span>
                </td>
                <td className="p-3">
                  {u.hmrcConnection?.isActive ? (
                    <span className="text-xs font-medium text-[var(--forest)]">Connected</span>
                  ) : (
                    <span className="text-xs text-muted-foreground/70">Not connected</span>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">{u.createdAt.toLocaleDateString("en-GB")}</td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted-foreground/70">
                  No users yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
