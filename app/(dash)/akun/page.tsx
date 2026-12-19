import Link from "next/link";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";
import { ConfirmDelete } from "@/components/confirm-delete";
import { deleteAccount, toggleStatus } from "./actions";
import { AccountForm } from "./account-form";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";
import { PasswordCell } from "./password-cell";
import { StatusCheck } from "./status-check";

export const dynamic = "force-dynamic";

const PER_PAGE = 50;

export default async function AkunPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; new?: string; edit?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const like = `%${q}%`;

  const [rows, countRows] = await Promise.all([
    sql`
      SELECT id, nama_akun, password, is_create, is_otw, is_ready, is_masukin, tipe, fruit
      FROM accounts
      WHERE nama_akun ILIKE ${like} OR tipe ILIKE ${like} OR fruit ILIKE ${like}
      ORDER BY id
      LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
    sql`SELECT COUNT(*)::int AS n FROM accounts WHERE nama_akun ILIKE ${like} OR tipe ILIKE ${like} OR fruit ILIKE ${like}`,
  ]);
  const accounts = rows as Account[];

  const total = countRows[0].n as number;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const editing = sp.edit && can.update(user) ? accounts.find((a) => a.id === Number(sp.edit)) : undefined;

  const canEdit = can.update(user);
  const showActions = canEdit || can.delete(user);
  const pageHref = (p: number) => `/akun?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Data Akun</h1>
        {can.create(user) && !sp.new && <Link href="/akun?new=1" className="btn-primary">+ Tambah</Link>}
      </div>

      {sp.new && can.create(user) && <AccountForm />}
      {editing && <AccountForm key={editing.id} account={editing} />}

      {!can.create(user) && !can.delete(user) && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Akun kamu bisa melihat data dan centang status. Minta akses Tambah/Hapus ke SuperAdmin.
        </p>
      )}

      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Cari nama akun / tipe / fruit..." className="input max-w-xs" />
        <button className="btn-outline">Cari</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-neutral-200 bg-neutral-50">
            <tr>
              <th className="th w-12">No</th>
              <th className="th">Nama Akun</th>
              <th className="th">Password</th>
              {STATUS_FIELDS.map((s) => (
                <th key={s.key} className="th text-center">{s.label}</th>
              ))}
              <th className="th">Tipe</th>
              <th className="th">Fruit</th>
              {showActions && <th className="th text-right">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {accounts.length === 0 && (
              <tr><td colSpan={10} className="td py-10 text-center text-neutral-400">Belum ada data.</td></tr>
            )}
            {accounts.map((a, i) => (
              <tr key={a.id} className="hover:bg-neutral-50">
                <td className="td text-neutral-500">{(page - 1) * PER_PAGE + i + 1}</td>
                <td className="td font-medium">{a.nama_akun}</td>
                <td className="td"><PasswordCell value={a.password} /></td>
                {STATUS_FIELDS.map((s) => (
                  <td key={s.key} className="td">
                    <StatusCheck action={toggleStatus} id={a.id} field={s.key} on={a[s.key]} disabled={!can.toggleStatus(user)} />
                  </td>
                ))}
                <td className="td">{a.tipe || "-"}</td>
                <td className="td">{a.fruit || "-"}</td>
                {showActions && (
                  <td className="td">
                    <div className="flex justify-end gap-3">
                      {canEdit && <Link href={`/akun?edit=${a.id}`} className="text-sm hover:underline">Edit</Link>}
                      {can.delete(user) && <ConfirmDelete action={deleteAccount} id={a.id} message={`Hapus akun ${a.nama_akun}?`} />}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-neutral-500">
        <span>{angka(total)} akun</span>
        <div className="flex items-center gap-2">
          {page > 1 && <Link href={pageHref(page - 1)} className="btn-outline">Sebelumnya</Link>}
          <span>Hal {page} / {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="btn-outline">Berikutnya</Link>}
        </div>
      </div>
    </div>
  );
}
