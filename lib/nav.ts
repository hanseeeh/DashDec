import { Cherry, Database, LayoutDashboard, UserCog, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; superadmin?: boolean };

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/akun", label: "Data Akun", icon: Database },
  { href: "/users", label: "Kelola User", icon: UserCog, superadmin: true },
  { href: "/stock", label: "Stock Fruit", icon: Cherry },
];

const EXTRA: Record<string, string> = { "/profil": "Profil" };

export const labelForPath = (pathname: string) =>
  NAV.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`))?.label ?? EXTRA[pathname] ?? "";
