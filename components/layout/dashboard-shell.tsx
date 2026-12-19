"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { SIDEBAR_COOKIE } from "@/lib/sidebar";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function DashboardShell({
  name,
  username,
  role,
  avatar,
  initialCollapsed,
  children,
}: {
  name: string;
  username: string;
  role: string;
  avatar: string | null;
  initialCollapsed: boolean;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const pathname = usePathname();
  useEffect(() => setMobileOpen(false), [pathname]);

  const toggle = () =>
    setCollapsed((cur) => {
      const next = !cur;
      document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "open"}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div data-sidebar={collapsed ? "collapsed" : "open"} className="min-h-screen">
      <aside className="card fixed bottom-3 left-3 top-3 z-30 hidden w-[var(--sidebar-current)] transition-[width] duration-200 ease-out lg:block">
        <Sidebar role={role} collapsed={collapsed} />
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Buka sidebar" : "Ciutkan sidebar"}
          aria-pressed={collapsed}
          title={`${collapsed ? "Buka" : "Ciutkan"} sidebar (Ctrl+B)`}
          className="glass-pop absolute -right-3 top-8 z-10 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
        >
          <ChevronLeft className={cn("size-3.5 transition-transform duration-200", collapsed && "rotate-180")} />
        </button>
      </aside>

      {mobileOpen && (
        <>
          <div onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden" />
          <aside className="glass-pop fixed bottom-3 left-3 top-3 z-50 w-[var(--sidebar-width)] rounded-2xl lg:hidden">
            <Sidebar role={role} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </>
      )}

      <div className="flex min-h-screen min-w-0 flex-col px-3 pb-3 transition-[padding] duration-200 ease-out lg:pl-[calc(var(--sidebar-current)+1.5rem)]">
        <Topbar name={name} username={username} role={role} avatar={avatar} onOpenSidebar={() => setMobileOpen(true)} />
        <main className="flex-1 px-1 py-5 sm:px-2">{children}</main>
      </div>
    </div>
  );
}
