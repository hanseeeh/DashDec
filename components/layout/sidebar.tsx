"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, UserRound } from "lucide-react";
import { NAV } from "@/lib/nav";
import { cn, roleLabel } from "@/lib/utils";
import { logout } from "@/app/login/actions";
import { Logo } from "./logo";

function rowClass(active: boolean, collapsed: boolean) {
  return cn(
    "flex items-center rounded-lg border text-sm transition-colors",
    collapsed ? "mx-auto size-10 justify-center" : "w-full gap-3 px-2.5 py-2",
    active
      ? "border-[var(--border)] bg-[var(--surface-hover)] font-medium text-[var(--foreground)]"
      : "border-transparent text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
  );
}

function GroupLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  if (collapsed) return <div className="mx-auto my-3 h-px w-8 bg-[var(--border)]" />;
  return (
    <p className="px-3 pb-1.5 pt-5 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-soft)]">{children}</p>
  );
}

export function Sidebar({
  role,
  collapsed = false,
  onNavigate,
}: {
  role: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = NAV.filter((n) => !n.superadmin || role === "superadmin");

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 shrink-0 items-center gap-2.5", collapsed ? "justify-center" : "px-5")}>
        <Logo />
        {!collapsed && (
          <>
            <span className="text-base font-bold tracking-tight">DashDec</span>
            <span className="truncate rounded-md border border-[var(--border-strong)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)]">
              {roleLabel(role)}
            </span>
          </>
        )}
      </div>

      <nav className={cn("flex-1 overflow-y-auto pb-4", collapsed ? "px-2" : "px-3")} aria-label="Main">
        <GroupLabel collapsed={collapsed}>Menu</GroupLabel>
        <ul className={cn(collapsed ? "space-y-1" : "space-y-0.5")}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  title={collapsed ? item.label : undefined}
                  className={rowClass(active, collapsed)}
                >
                  <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        <GroupLabel collapsed={collapsed}>General</GroupLabel>
        <Link
          href="/profil"
          onClick={onNavigate}
          aria-current={pathname === "/profil" ? "page" : undefined}
          aria-label={collapsed ? "Profil" : undefined}
          title={collapsed ? "Profil" : undefined}
          className={cn(rowClass(pathname === "/profil", collapsed), "mb-0.5")}
        >
          <UserRound className="size-[18px] shrink-0" strokeWidth={1.75} />
          {!collapsed && <span className="flex-1 truncate">Profil</span>}
        </Link>
        <form action={logout}>
          <button
            type="submit"
            aria-label={collapsed ? "Keluar" : undefined}
            title={collapsed ? "Keluar" : undefined}
            className={cn(
              "flex cursor-pointer items-center rounded-lg border border-transparent text-sm text-[var(--muted)] transition-colors hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]",
              collapsed ? "mx-auto size-10 justify-center" : "w-full gap-3 px-2.5 py-2 text-left"
            )}
          >
            <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} />
            {!collapsed && "Keluar"}
          </button>
        </form>
      </nav>
    </div>
  );
}
