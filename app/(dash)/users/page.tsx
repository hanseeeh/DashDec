import Link from "next/link";
import { sql } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { ConfirmDelete } from "@/components/confirm-delete";
import { deleteUser, togglePermission } from "./actions";
import { UserForm, type UserRow } from "./user-form";

export const dynamic = "force-dynamic";

function Toggle({ id, field, on }: { id: number; field: "can_create" | "can_delete"; on: boolean }) {
  return (
    <form action={togglePermission}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <button
        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
          on ? "bg-neutral-900 text-white" : "border border-neutral-300 text-neutral-500"
        }`}
        title="Klik untuk ubah akses"
      >
        {on ? "Diizinkan" : "Tidak"}
      </button>
    </form>
  );
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; edit?: string }>;
}) {
  const me = await requireSuperAdmin();
  const sp = await searchParams;

  const users = (await sql`
    SELECT id, name, username, role, can_create, can_delete
    FROM users ORDER BY role DESC, name`) as UserRow[];

  const editing = sp.edit ? users.find((u) => u.id === Number(sp.edit)) : undefined;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Kelola User</h1>
          <p className="text-sm text-neutral-500">Atur akun dan akses Tambah/Hapus untuk Admin.</p>
        </div>
        {!sp.new && <Link href="/users?new=1" className="btn-primary">+ Tambah User</Link>}
      </div>

      {sp.new && <UserForm />}
      {editing && <UserForm key={editing.id} user={editing} />}

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="th">Nama</th>
              <th className="th">Username</th>
              <th className="th">Role</th>
              <th className="th">Tambah</th>
              <th className="th">Hapus</th>
              <th className="th text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-neutral-50">
                <td className="td font-medium">
                  {u.name} {u.id === me.id && <span className="text-xs text-neutral-400">(kamu)</span>}
                </td>
                <td className="td text-neutral-500">{u.username}</td>
                <td className="td">{u.role === "superadmin" ? "SuperAdmin" : "Admin"}</td>
                <td className="td">
                  {u.role === "superadmin" ? <span className="text-xs text-neutral-400">Penuh</span> : <Toggle id={u.id} field="can_create" on={u.can_create} />}
                </td>
                <td className="td">
                  {u.role === "superadmin" ? <span className="text-xs text-neutral-400">Penuh</span> : <Toggle id={u.id} field="can_delete" on={u.can_delete} />}
                </td>
                <td className="td">
                  <div className="flex justify-end gap-3">
                    <Link href={`/users?edit=${u.id}`} className="text-sm hover:underline">Edit</Link>
                    {u.id !== me.id && <ConfirmDelete action={deleteUser} id={u.id} message={`Hapus user ${u.name}?`} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
