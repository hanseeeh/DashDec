import Link from "next/link";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { CircleCheck, Cherry, Database, LogIn, Plus } from "lucide-react";
import { StatTile } from "@/components/ui/stat-tile";
import { angka } from "@/lib/format";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/ui/page-header";
import { SearchForm } from "@/components/ui/search-form";
import { SortTh } from "@/components/ui/sort-th";
import { buildHref, resolveSort } from "@/lib/sort";
import { Pagination } from "@/components/ui/pagination";
import { EmptyRow } from "@/components/ui/empty-row";
import { EditLink } from "@/components/ui/edit-link";
import { Notice } from "@/components/ui/notice";
import { deleteAccount, toggleStatus } from "./actions";
import { AccountForm } from "./account-form";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";
import { getFruitOptions } from "@/lib/fruit-stock";
import { PasswordCell } from "./password-cell";
import { StatusCheck } from "./status-check";
import { AccountDetail } from "./account-detail";
import { FruitCell } from "./fruit-cell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Data Akun" };

const PER_PAGE = 50;

const SORTS: Record<string, string> = {
  no: "a.id",
  nama: "lower(a.nama_akun)",
  is_create: "a.is_create",
  is_otw: "a.is_otw",
  is_ready: "a.is_ready",
  is_masukin: "a.is_masukin",
  tipe: "lower(a.tipe)",
  fruit: "cardinality(a.fruits)",
};

export default async function AkunPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; new?: string; edit?: string; sort?: string; dir?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const like = `%${q}%`;
  const { state: sort, order } = resolveSort(SORTS, sp.sort, sp.dir, "no");
  const keep = { q: q || undefined, sort: sort.custom ? sort.key : undefined, dir: sort.custom ? sort.dir : undefined };

  const [rows, countRows, sumRows] = await Promise.all([
    sql`
      SELECT a.id, a.nama_akun, a.password, a.is_create, a.is_otw, a.is_ready, a.is_masukin, a.tipe, a.fruits,
        u.name AS dibuat_oleh, a.created_at AS dibuat_pada
      FROM accounts a LEFT JOIN users u ON u.id = a.created_by
      WHERE a.nama_akun ILIKE ${like} OR a.tipe ILIKE ${like} OR array_to_string(a.fruits, ' ') ILIKE ${like}
      ORDER BY ${sql.unsafe(order)}, a.id
      LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
    sql`SELECT COUNT(*)::int AS n FROM accounts WHERE nama_akun ILIKE ${like} OR tipe ILIKE ${like} OR array_to_string(fruits, ' ') ILIKE ${like}`,
    sql`
      SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_ready)::int AS ready,
        COUNT(*) FILTER (WHERE is_masukin)::int AS masukin,
        COALESCE(SUM(cardinality(fruits)), 0)::int AS fruit
      FROM accounts`,
  ]);
  const accounts = rows as Account[];

  const total = countRows[0].n as number;
  const sum = sumRows[0];
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const editing = sp.edit && can.update(user) ? accounts.find((a) => a.id === Number(sp.edit)) : undefined;

  const canEdit = can.update(user);
  const showForm = (sp.new && can.create(user)) || editing;
  const fruitOptions = showForm ? await getFruitOptions() : [];
  const pageHref = (p: number) => buildHref("/akun", { ...keep, page: String(p) });

  const sh = { sort, path: "/akun", params: keep };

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

      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total Akun" value={angka(sum.total)} icon={Database} hint="Semua akun tercatat" />
        <StatTile label="Ready" value={angka(sum.ready)} icon={CircleCheck} progress={sum.total ? sum.ready / sum.total : 0} />
        <StatTile label="Sudah Masukin" value={angka(sum.masukin)} icon={LogIn} progress={sum.total ? sum.masukin / sum.total : 0} />
        <StatTile label="Fruit Terpakai" value={angka(sum.fruit)} icon={Cherry} hint="Total fruit di semua akun" />
      </div>

      {!can.create(user) && !can.delete(user) && (
        <Notice>Akun kamu bisa melihat data dan centang status. Minta akses Tambah/Hapus ke SuperAdmin.</Notice>
      )}

      {sp.new && can.create(user) && <div className="mb-3"><AccountForm fruitOptions={fruitOptions} /></div>}
      {editing && <div className="mb-3"><AccountForm key={editing.id} account={editing} fruitOptions={fruitOptions} /></div>}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <SearchForm defaultValue={q} placeholder="Cari nama akun / tipe / fruit..." path="/akun" keep={{ sort: keep.sort, dir: keep.dir }} />
          <p className="text-xs text-[var(--muted)]">{q ? `${angka(total)} hasil untuk "${q}"` : `${angka(total)} akun`}</p>
        </div>
        <ul className="divide-y divide-[var(--border)] md:hidden">
          {accounts.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-[var(--muted)]">{q ? `Tidak ada hasil untuk "${q}".` : "Belum ada data."}</li>
          )}
          {accounts.map((a, i) => (
            <li key={a.id} className="space-y-3 px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs tabular-nums text-[var(--muted)]">#{(page - 1) * PER_PAGE + i + 1}</p>
                  <AccountDetail account={a} canEdit={canEdit} trigger="name" />
                </div>
                <div className="flex shrink-0 gap-1">
                  <AccountDetail account={a} canEdit={canEdit} />
                  {canEdit && <EditLink href={`/akun?edit=${a.id}`} />}
                  {can.delete(user) && <ConfirmDelete action={deleteAccount} id={a.id} message={`Hapus akun ${a.nama_akun}?`} />}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <PasswordCell value={a.password} />
                {a.tipe && (
                  <span className="truncate rounded-md border border-[var(--border-strong)] px-2 py-0.5 text-xs font-medium">{a.tipe}</span>
                )}
              </div>
              <FruitCell fruits={a.fruits} />
              <div className="grid grid-cols-4 gap-2">
                {STATUS_FIELDS.map((s) => (
                  <div key={s.key} className="flex flex-col items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-2">
                    <StatusCheck action={toggleStatus} id={a.id} field={s.key} on={a[s.key]} disabled={!can.toggleStatus(user)} />
                    <span className="text-center text-[10px] leading-tight text-[var(--muted)]">{s.label}</span>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1100px] table-fixed border-collapse">
            <colgroup>
              <col className="w-12" />
              <col />
              <col className="w-36" />
              {STATUS_FIELDS.map((s) => (
                <col key={s.key} className={s.key === "is_masukin" ? "w-32" : "w-20"} />
              ))}
              <col className="w-28" />
              <col />
              <col className="w-36" />
            </colgroup>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <SortTh label="No" col="no" {...sh} />
                <SortTh label="Nama Akun" col="nama" {...sh} />
                <th className="th">Password</th>
                {STATUS_FIELDS.map((s) => (
                  <SortTh key={s.key} label={s.label} col={s.key} className="text-center" {...sh} />
                ))}
                <SortTh label="Tipe" col="tipe" className="pl-6" {...sh} />
                <SortTh label="Fruit" col="fruit" {...sh} />
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 && <EmptyRow colSpan={10} message={q ? `Tidak ada hasil untuk "${q}".` : "Belum ada data."} />}
              {accounts.map((a, i) => (
                <tr key={a.id} className="border-b border-[var(--border)] transition-colors last:border-0 hover:bg-[var(--surface-hover)]">
                  <td className="td tabular-nums text-[var(--muted)]">{(page - 1) * PER_PAGE + i + 1}</td>
                  <td className="td"><AccountDetail account={a} canEdit={canEdit} trigger="name" /></td>
                  <td className="td"><PasswordCell value={a.password} /></td>
                  {STATUS_FIELDS.map((s) => (
                    <td key={s.key} className="td">
                      <StatusCheck action={toggleStatus} id={a.id} field={s.key} on={a[s.key]} disabled={!can.toggleStatus(user)} />
                    </td>
                  ))}
                  <td className="td pl-6">
                    {a.tipe ? (
                      <span className="inline-flex max-w-full truncate rounded-md border border-[var(--border-strong)] px-2 py-0.5 text-xs font-medium" title={a.tipe}>
                        {a.tipe}
                      </span>
                    ) : (
                      <span className="text-[var(--muted-soft)]">-</span>
                    )}
                  </td>
                  <td className="td"><FruitCell fruits={a.fruits} /></td>
                  <td className="td">
                      <div className="flex justify-end gap-2">
                        <AccountDetail account={a} canEdit={canEdit} />
                        {canEdit && <EditLink href={`/akun?edit=${a.id}`} />}
                        {can.delete(user) && <ConfirmDelete action={deleteAccount} id={a.id} message={`Hapus akun ${a.nama_akun}?`} />}
                      </div>
                    </td>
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
