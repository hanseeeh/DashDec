import Link from "next/link";
import { Plus } from "lucide-react";
import { sql } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { cn, initials, roleLabel } from "@/lib/utils";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/ui/page-header";
import { EditLink } from "@/components/ui/edit-link";
import { deleteUser, togglePermission } from "./actions";
import { UserForm, type UserRow } from "./user-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kelola User" };

function Toggle({ id, field, on }: { id: number; field: "can_create" | "can_delete"; on: boolean }) {
  return (
    <form action={togglePermission}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <button
        title="Klik untuk ubah akses"
        className={cn(
          "inline-flex cursor-pointer items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
          on ? "bg-[var(--success)]/10 text-[var(--success)] hover:bg-[var(--success)]/20" : "bg-[var(--surface-hover)] text-[var(--muted)] hover:bg-[var(--border)]"
        )}
      >
        {on ? "Diizinkan" : "Tidak"}
      </button>
    </form>
  );
}

const Full = () => <span className="inline-flex rounded-full bg-[var(--surface-hover)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">Penuh</span>;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ new?: string; edit?: string }> }) {
  const me = await requireSuperAdmin();
  const sp = await searchParams;

  const users = (await sql`SELECT id, name, username, role, can_create, can_delete FROM users ORDER BY role DESC, name`) as UserRow[];
  const editing = sp.edit ? users.find((u) => u.id === Number(sp.edit)) : undefined;

  return (
    <div>
      <PageHeader
        title="Kelola User"
        description="Atur akun dan akses Tambah/Hapus untuk Admin."
        action={
          !sp.new ? (
            <Link href="/users?new=1" className="btn-primary">
              <Plus className="size-4" /> Tambah User
            </Link>
          ) : null
        }
      />

      {sp.new && <div className="mb-4"><UserForm /></div>}
      {editing && <div className="mb-4"><UserForm key={editing.id} user={editing} /></div>}

      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <th className="th">User</th>
                <th className="th">Role</th>
                <th className="th">Akses Tambah</th>
                <th className="th">Akses Hapus</th>
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border)] transition-colors last:border-0 hover:bg-[var(--surface-hover)]">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-hover)] text-[11px] font-semibold">
                        {initials(u.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {u.name} {u.id === me.id && <span className="text-xs font-normal text-[var(--muted-soft)]">(kamu)</span>}
                        </p>
                        <p className="truncate text-xs text-[var(--muted)]">@{u.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    <span className="inline-flex rounded-md border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                      {roleLabel(u.role)}
                    </span>
                  </td>
                  <td className="td">{u.role === "superadmin" ? <Full /> : <Toggle id={u.id} field="can_create" on={u.can_create} />}</td>
                  <td className="td">{u.role === "superadmin" ? <Full /> : <Toggle id={u.id} field="can_delete" on={u.can_delete} />}</td>
                  <td className="td">
                    <div className="flex justify-end gap-1">
                      <EditLink href={`/users?edit=${u.id}`} />
                      {u.id !== me.id && <ConfirmDelete action={deleteUser} id={u.id} message={`Hapus user ${u.name}?`} />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
