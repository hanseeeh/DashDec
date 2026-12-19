"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { labelForPath } from "@/lib/nav";
import { initials, roleLabel } from "@/lib/utils";
import { logout } from "@/app/login/actions";
import { ThemeToggle } from "./theme-toggle";

export function Topbar({ name, role, onOpenSidebar }: { name: string; role: string; onOpenSidebar: () => void }) {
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
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--background)]/90 px-4 backdrop-blur sm:px-6 lg:px-8">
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

      <ThemeToggle />

      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Menu akun"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-[var(--fill-strong)] text-[11px] font-semibold text-[var(--on-foreground)] transition-opacity hover:opacity-85"
        >
          {initials(name)}
        </button>

        {open && (
          <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-pop)]">
            <div className="border-b border-[var(--border)] px-4 py-3">
              <p className="truncate text-sm font-semibold">{name}</p>
              <p className="truncate text-xs text-[var(--muted)]">{roleLabel(role)}</p>
            </div>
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
