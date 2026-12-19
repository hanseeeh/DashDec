import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { avatarUrl } from "@/lib/utils";
import { SIDEBAR_COOKIE } from "@/lib/sidebar";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === "collapsed";
  return (
    <DashboardShell name={user.name} username={user.username} role={user.role} avatar={avatarUrl(user.id, user.avatar_v)} initialCollapsed={collapsed}>
      {children}
    </DashboardShell>
  );
}
