"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, LogOut, Menu, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { labelForPath } from "@/lib/nav";
import { roleLabel } from "@/lib/utils";
import { logout } from "@/app/login/actions";
import { ThemeToggle } from "./theme-toggle";
import { BackgroundSettings } from "@/components/background/background-settings";

export function Topbar({
  name,
  username,
  role,
  avatar,
  onOpenSidebar,
}: {
  name: string;
  username: string;
  role: string;
  avatar: string | null;
  onOpenSidebar: () => void;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="card sticky top-3 z-20 mt-3 flex h-14 shrink-0 items-center gap-3 px-3 sm:px-4">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Buka navigasi"
        className="-ml-1 cursor-pointer rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        <LayoutDashboard className="hidden size-4 shrink-0 text-[var(--muted-soft)] sm:block" strokeWidth={1.75} />
        <span className="hidden text-[var(--muted)] sm:inline">DashDec</span>
        <span className="hidden text-[var(--muted-soft)] sm:inline">/</span>
        <span className="truncate font-medium">{labelForPath(pathname)}</span>
      </nav>

      <BackgroundSettings />
      <ThemeToggle />

      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Menu akun"
          className="cursor-pointer rounded-full transition-opacity hover:opacity-85"
        >
          <Avatar name={name} src={avatar} className="size-9 text-[11px] ring-1 ring-[var(--border-strong)]" />
        </button>

        {open && (
          <div role="menu" className="glass-pop absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl">
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3">
              <Avatar name={name} src={avatar} className="size-9 text-[11px]" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="truncate text-xs text-[var(--muted)]">@{username} · {roleLabel(role)}</p>
              </div>
            </div>
            <Link
              href="/profil"
              role="menuitem"
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-[var(--surface-hover)]"
            >
              <UserRound className="size-4" />
              Profil
            </Link>
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--danger)] hover:bg-[var(--danger)]/10"
              >
                <LogOut className="size-4" />
                Keluar
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
