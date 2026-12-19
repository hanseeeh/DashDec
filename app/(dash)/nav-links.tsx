"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const pathname = usePathname();
  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/akun", label: "Data Akun" },
    ...(isSuperAdmin ? [{ href: "/users", label: "Kelola User" }] : []),
  ];

  return (
    <nav className="space-y-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`block rounded-md px-2 py-2 text-sm ${
            pathname.startsWith(l.href) ? "bg-neutral-100 font-medium" : "text-neutral-600 hover:bg-neutral-50"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
