import Link from "next/link";
import { KeyRound, Plus, ShieldCheck, UserRound, Users } from "lucide-react";
import { StatTile } from "@/components/ui/stat-tile";
import { sql } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { avatarUrl, cn, roleLabel } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/ui/page-header";
import { EditLink } from "@/components/ui/edit-link";
import { EmptyRow } from "@/components/ui/empty-row";
import { SearchForm } from "@/components/ui/search-form";
import { SortTh } from "@/components/ui/sort-th";
import { resolveSort } from "@/lib/sort";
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

const SORTS: Record<string, string> = {
  user: "lower(name)",
  role: "role",
  tambah: "(role = 'superadmin' OR can_create)",
  hapus: "(role = 'superadmin' OR can_delete)",
};

const Full = () => <span className="inline-flex rounded-full bg-[var(--surface-hover)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">Penuh</span>;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; edit?: string; q?: string; sort?: string; dir?: string }>;
}) {
  const me = await requireSuperAdmin();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const like = `%${q}%`;
  const { state: sort, order } = resolveSort(SORTS, sp.sort, sp.dir, "role", "desc");
  const keep = { q: q || undefined, sort: sort.custom ? sort.key : undefined, dir: sort.custom ? sort.dir : undefined };
  const sh = { sort, path: "/users", params: keep };

  const [all, rows] = await Promise.all([
    sql`SELECT id, name, username, role, can_create, can_delete FROM users`,
    sql`
      SELECT id, name, username, role, can_create, can_delete,
        CASE WHEN avatar IS NULL THEN NULL ELSE avatar_v END AS avatar_v
      FROM users
      WHERE name ILIKE ${like} OR username ILIKE ${like} OR role ILIKE ${like}
      ORDER BY ${sql.unsafe(order)}, lower(name)`,
  ]);
  const allUsers = all as UserRow[];
  const users = rows as UserRow[];
  const editing = sp.edit ? allUsers.find((u) => u.id === Number(sp.edit)) : undefined;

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

      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total User" value={allUsers.length} icon={Users} />
        <StatTile label="SuperAdmin" value={allUsers.filter((u) => u.role === "superadmin").length} icon={ShieldCheck} />
        <StatTile label="Admin" value={allUsers.filter((u) => u.role === "admin").length} icon={UserRound} />
        <StatTile
          label="Admin Punya Akses"
          value={allUsers.filter((u) => u.role === "admin" && (u.can_create || u.can_delete)).length}
          icon={KeyRound}
          hint="Tambah atau Hapus"
        />
      </div>

      {sp.new && <div className="mb-3"><UserForm /></div>}
      {editing && <div className="mb-3"><UserForm key={editing.id} user={editing} /></div>}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <SearchForm defaultValue={q} placeholder="Cari nama / username / role..." path="/users" keep={{ sort: keep.sort, dir: keep.dir }} />
          <p className="text-xs text-[var(--muted)]">{q ? `${users.length} hasil untuk "${q}"` : `${users.length} user`}</p>
        </div>
        <ul className="divide-y divide-[var(--border)] md:hidden">
          {users.length === 0 && <li className="px-4 py-10 text-center text-sm text-[var(--muted)]">{`Tidak ada user untuk "${q}".`}</li>}
          {users.map((u) => (
            <li key={u.id} className="space-y-3 px-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={u.name} src={avatarUrl(u.id, u.avatar_v)} className="size-9 text-[11px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {u.name} {u.id === me.id && <span className="text-xs font-normal text-[var(--muted-soft)]">(kamu)</span>}
                  </p>
                  <p className="truncate text-xs text-[var(--muted)]">@{u.username}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <EditLink href={`/users?edit=${u.id}`} />
                  {u.id !== me.id && <ConfirmDelete action={deleteUser} id={u.id} message={`Hapus user ${u.name}?`} />}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
                <span className="rounded-md border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] font-medium">{roleLabel(u.role)}</span>
                <span className="flex items-center gap-1.5">
                  Tambah {u.role === "superadmin" ? <Full /> : <Toggle id={u.id} field="can_create" on={u.can_create} />}
                </span>
                <span className="flex items-center gap-1.5">
                  Hapus {u.role === "superadmin" ? <Full /> : <Toggle id={u.id} field="can_delete" on={u.can_delete} />}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <SortTh label="User" col="user" {...sh} />
                <SortTh label="Role" col="role" {...sh} />
                <SortTh label="Akses Tambah" col="tambah" {...sh} />
                <SortTh label="Akses Hapus" col="hapus" {...sh} />
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && <EmptyRow colSpan={5} message={`Tidak ada user untuk "${q}".`} />}
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border)] transition-colors last:border-0 hover:bg-[var(--surface-hover)]">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} src={avatarUrl(u.id, u.avatar_v)} className="size-8 text-[11px]" />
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
                    <div className="flex justify-end gap-2">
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
