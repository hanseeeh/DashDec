"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { NAV } from "@/lib/nav";
import { cn, roleLabel } from "@/lib/utils";
import { logout } from "@/app/login/actions";
import { Logo } from "./logo";

function rowClass(active: boolean) {
  return cn(
    "flex w-full items-center gap-3 rounded-lg border py-2 px-2.5 text-sm transition-colors",
    active
      ? "border-[var(--border)] bg-[var(--surface-hover)] font-medium text-[var(--foreground)]"
      : "border-transparent text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1.5 pt-5 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-soft)]">
      {children}
    </p>
  );
}

export function Sidebar({ role, onNavigate }: { role: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = NAV.filter((n) => !n.superadmin || role === "superadmin");

  return (
    <div className="flex h-full flex-col bg-[var(--background)]">
      <div className="flex h-16 shrink-0 items-center gap-2.5 px-5">
        <Logo />
        <span className="text-base font-bold tracking-tight">DashDec</span>
        <span className="truncate rounded-md border border-[var(--border-strong)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)]">
          {roleLabel(role)}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        <GroupLabel>Menu</GroupLabel>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={rowClass(active)}>
                  <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />
                  <span className="flex-1 truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <GroupLabel>General</GroupLabel>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-left text-sm text-[var(--muted)] transition-colors hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]"
          >
            <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} />
            Keluar
          </button>
        </form>
      </nav>
    </div>
  );
}
