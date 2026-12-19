import { requireUser } from "@/lib/auth";
import { logout } from "../login/actions";
import { NavLinks } from "./nav-links";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col border-r border-neutral-200 p-4">
        <div className="mb-6 px-2 text-lg font-semibold">DashDec</div>
        <NavLinks isSuperAdmin={user.role === "superadmin"} />
        <div className="mt-auto border-t border-neutral-200 px-2 pt-4">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="mb-3 text-xs text-neutral-500">{user.role === "superadmin" ? "SuperAdmin" : "Admin"}</p>
          <form action={logout}>
            <button className="btn-outline w-full">Keluar</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-neutral-50/50 p-8">{children}</main>
    </div>
  );
}
