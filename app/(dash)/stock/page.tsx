import Link from "next/link";
import { Boxes, Cherry, Lock, PackageX, Plus, Users } from "lucide-react";
import { StatTile } from "@/components/ui/stat-tile";
import { StockBadge } from "@/components/ui/stock-badge";
import { getStockSummary } from "@/lib/fruit-stock";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";
import { ConfirmDelete } from "@/components/confirm-delete";
import { PageHeader } from "@/components/ui/page-header";
import { SearchForm } from "@/components/ui/search-form";
import { SortTh } from "@/components/ui/sort-th";
import { resolveSort } from "@/lib/sort";
import { EmptyRow } from "@/components/ui/empty-row";
import { EditLink } from "@/components/ui/edit-link";
import { Notice } from "@/components/ui/notice";
import { deleteFruit } from "./actions";
import { StockForm, type FruitRow } from "./stock-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stock Fruit" };

const SORTS: Record<string, string> = {
  no: "id",
  nama: "lower(name)",
  stok: "stock",
  dipakai: "used",
  sisa: "sisa",
};

export default async function StockPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; new?: string; edit?: string; sort?: string; dir?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";

  const { state: sort, order } = resolveSort(SORTS, sp.sort, sp.dir, "nama");
  const keep = { q: q || undefined, sort: sort.custom ? sort.key : undefined, dir: sort.custom ? sort.dir : undefined };
  const sh = { sort, path: "/stock", params: keep };

  const [fruitRows, sum] = await Promise.all([
    sql`
      SELECT id, name, stock, used FROM fruit_usage
      WHERE name ILIKE ${`%${q}%`}
      ORDER BY ${sql.unsafe(order)}, lower(name)`,
    getStockSummary(),
  ]);
  const fruits = fruitRows as FruitRow[];

  const editing = sp.edit && can.update(user) ? fruits.find((f) => f.id === Number(sp.edit)) : undefined;

  return (
    <div>
      <PageHeader
        title="Stock Fruit"
        description="Daftar fruit yang bisa dipilih di Data Akun. Sisa = stok − dipakai akun."
        action={
          can.create(user) && !sp.new ? (
            <Link href="/stock?new=1" className="btn-primary">
              <Plus className="size-4" /> Tambah Fruit
            </Link>
          ) : null
        }
      />

      <div className="mb-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Jenis Fruit" value={angka(sum.jenis)} icon={Cherry} hint="Terdaftar di stock" />
        <StatTile label="Total Stok" value={angka(sum.stok)} icon={Boxes} hint={`Sisa ${angka(sum.stok - sum.dipakai)}`} />
        <StatTile label="Dipakai Akun" value={angka(sum.dipakai)} icon={Users} progress={sum.stok ? sum.dipakai / sum.stok : 0} />
        <StatTile label="Habis" value={angka(sum.habis)} icon={PackageX} hint={sum.habis ? "Perlu ditambah stoknya" : "Semua masih ada"} />
      </div>

      {!can.create(user) && !can.delete(user) && <Notice>Akun kamu hanya bisa melihat stock. Minta akses Tambah/Hapus ke SuperAdmin.</Notice>}

      {sp.new && can.create(user) && <div className="mb-3"><StockForm /></div>}
      {editing && <div className="mb-3"><StockForm key={editing.id} fruit={editing} /></div>}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
          <SearchForm defaultValue={q} placeholder="Cari fruit..." path="/stock" keep={{ sort: keep.sort, dir: keep.dir }} />
          <p className="text-xs text-[var(--muted)]">
            {q ? `${angka(fruits.length)} hasil untuk "${q}"` : `${angka(fruits.length)} fruit`}
          </p>
        </div>
        <ul className="divide-y divide-[var(--border)] md:hidden">
          {fruits.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-[var(--muted)]">{q ? `Tidak ada hasil untuk "${q}".` : "Belum ada fruit."}</li>
          )}
          {fruits.map((f) => (
            <li key={f.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{f.name}</p>
                <p className="text-xs tabular-nums text-[var(--muted)]">
                  Stok {angka(f.stock)} · Dipakai {angka(f.used)}
                </p>
              </div>
              <StockBadge sisa={f.stock - f.used} />
              <div className="flex shrink-0 gap-1">
                {can.update(user) && <EditLink href={`/stock?edit=${f.id}`} />}
                {can.delete(user) &&
                        (f.used > 0 ? (
                          <span
                            title={`Masih dipakai ${f.used} akun, tidak bisa dihapus`}
                            className="flex size-8 cursor-not-allowed items-center justify-center rounded-lg text-[var(--muted-soft)]"
                          >
                            <Lock className="size-4" strokeWidth={1.75} />
                          </span>
                        ) : (
                          <ConfirmDelete action={deleteFruit} id={f.id} message={`Hapus fruit ${f.name}?`} />
                        ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] table-fixed border-collapse">
            <colgroup>
              <col className="w-12" />
              <col />
              <col className="w-28" />
              <col className="w-28" />
              <col className="w-28" />
              <col className="w-28" />
            </colgroup>
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                <SortTh label="No" col="no" {...sh} />
                <SortTh label="Nama Fruit" col="nama" {...sh} />
                <SortTh label="Stok" col="stok" className="text-right" {...sh} />
                <SortTh label="Dipakai" col="dipakai" className="text-right" {...sh} />
                <SortTh label="Sisa" col="sisa" className="text-center" {...sh} />
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {fruits.length === 0 && <EmptyRow colSpan={6} message={q ? `Tidak ada hasil untuk "${q}".` : "Belum ada fruit."} />}
              {fruits.map((f, i) => (
                <tr key={f.id} className="border-b border-[var(--border)] transition-colors last:border-0 hover:bg-[var(--surface-hover)]">
                  <td className="td tabular-nums text-[var(--muted)]">{i + 1}</td>
                  <td className="td truncate font-medium" title={f.name}>{f.name}</td>
                  <td className="td text-right tabular-nums">{angka(f.stock)}</td>
                  <td className="td text-right tabular-nums text-[var(--muted)]">{angka(f.used)}</td>
                  <td className="td text-center"><StockBadge sisa={f.stock - f.used} /></td>
                  <td className="td">
                    <div className="flex justify-end gap-2">
                      {can.update(user) && <EditLink href={`/stock?edit=${f.id}`} />}
                      {can.delete(user) &&
                        (f.used > 0 ? (
                          <span
                            title={`Masih dipakai ${f.used} akun, tidak bisa dihapus`}
                            className="flex size-8 cursor-not-allowed items-center justify-center rounded-lg text-[var(--muted-soft)]"
                          >
                            <Lock className="size-4" strokeWidth={1.75} />
                          </span>
                        ) : (
                          <ConfirmDelete action={deleteFruit} id={f.id} message={`Hapus fruit ${f.name}?`} />
                        ))}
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
