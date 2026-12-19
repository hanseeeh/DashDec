import Link from "next/link";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { Plus } from "lucide-react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/ui/page-header";
import { SearchForm } from "@/components/ui/search-form";
import { Pagination } from "@/components/ui/pagination";
import { EmptyRow } from "@/components/ui/empty-row";
import { EditLink } from "@/components/ui/edit-link";
import { Notice } from "@/components/ui/notice";
import { deleteAccount, toggleStatus } from "./actions";
import { AccountForm } from "./account-form";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";
import { PasswordCell } from "./password-cell";
import { StatusCheck } from "./status-check";

export const dynamic = "force-dynamic";
export const metadata = { title: "Data Akun" };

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
    <div>
      <PageHeader
        title="Data Akun"
        description="Catat akun beserta status prosesnya."
        action={
          can.create(user) && !sp.new ? (
            <Link href="/akun?new=1" className="btn-primary">
              <Plus className="size-4" /> Tambah Akun
            </Link>
          ) : null
        }
      />

      {!can.create(user) && !can.delete(user) && (
        <Notice>Akun kamu bisa melihat data dan centang status. Minta akses Tambah/Hapus ke SuperAdmin.</Notice>
      )}

      {sp.new && can.create(user) && <div className="mb-4"><AccountForm /></div>}
      {editing && <div className="mb-4"><AccountForm key={editing.id} account={editing} /></div>}

      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <SearchForm defaultValue={q} placeholder="Cari nama akun / tipe / fruit..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <th className="th w-12">No</th>
                <th className="th">Nama Akun</th>
                <th className="th">Password</th>
                {STATUS_FIELDS.map((s) => (
                  <th key={s.key} className="th w-16 whitespace-normal text-center leading-tight">{s.label}</th>
                ))}
                <th className="th">Tipe</th>
                <th className="th">Fruit</th>
                {showActions && <th className="th text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 && <EmptyRow colSpan={10} message={q ? `Tidak ada hasil untuk "${q}".` : "Belum ada data."} />}
              {accounts.map((a, i) => (
                <tr key={a.id} className="border-b border-[var(--border)] transition-colors last:border-0 hover:bg-[var(--surface-hover)]">
                  <td className="td text-[var(--muted)]">{(page - 1) * PER_PAGE + i + 1}</td>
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
                      <div className="flex justify-end gap-1">
                        {canEdit && <EditLink href={`/akun?edit=${a.id}`} />}
                        {can.delete(user) && <ConfirmDelete action={deleteAccount} id={a.id} message={`Hapus akun ${a.nama_akun}?`} />}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pages={pages} total={total} href={pageHref} unit="akun" />
      </div>
    </div>
  );
}
