import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Boxes,
  CircleCheck,
  Clock,
  Hammer,
  ListChecks,
  LogIn,
  PackageX,
  Plus,
  Shapes,
  ShieldCheck,
  Cherry,
  Truck,
} from "lucide-react";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatTile } from "@/components/ui/stat-tile";
import { StockBadge } from "@/components/ui/stock-badge";
import { BarList, type BarRow } from "@/components/ui/bar-list";
import { getStockSummary } from "@/lib/fruit-stock";
import { Panel, PanelEmpty } from "@/components/ui/panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2">
      <p className="truncate text-[11px] text-[var(--muted)]">{label}</p>
      <p className={cn("truncate text-base font-semibold tabular-nums", tone)}>{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();

  const [summary, perTipe, perFruit, latest, stockSum, lowStock, users, daily] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_create)::int AS create_n,
        COUNT(*) FILTER (WHERE is_otw)::int AS otw_n,
        COUNT(*) FILTER (WHERE is_ready)::int AS ready_n,
        COUNT(*) FILTER (WHERE is_masukin)::int AS masukin_n,
        COUNT(*) FILTER (WHERE NOT (is_create OR is_otw OR is_ready OR is_masukin))::int AS kosong_n,
        COUNT(*) FILTER (WHERE is_create AND is_otw AND is_ready AND is_masukin)::int AS lengkap_n,
        COUNT(DISTINCT NULLIF(tipe, ''))::int AS tipe_n,
        COALESCE(AVG(cardinality(fruits)), 0)::float8 AS avg_fruit,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS baru_n
      FROM accounts`,
    sql`SELECT COALESCE(NULLIF(tipe, ''), 'Tanpa tipe') AS label, COUNT(*)::int AS n FROM accounts GROUP BY 1 ORDER BY n DESC LIMIT 8`,
    sql`SELECT f AS label, COUNT(*)::int AS n FROM accounts, unnest(fruits) AS f GROUP BY 1 ORDER BY n DESC, 1 LIMIT 8`,
    sql`SELECT id, nama_akun, tipe, cardinality(fruits)::int AS jml_fruit, to_char(created_at, 'DD Mon') AS tgl FROM accounts ORDER BY created_at DESC, id DESC LIMIT 8`,
    getStockSummary(),
    sql`SELECT name, sisa FROM fruit_usage ORDER BY sisa, lower(name) LIMIT 8`,
    sql`
      SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE role = 'superadmin')::int AS super_n,
        COUNT(*) FILTER (WHERE role = 'admin')::int AS admin_n,
        COUNT(*) FILTER (WHERE role = 'admin' AND can_create)::int AS create_n,
        COUNT(*) FILTER (WHERE role = 'admin' AND can_delete)::int AS delete_n
      FROM users`,
    sql`
      SELECT to_char(d, 'Dy') AS label, to_char(d, 'DD/MM') AS tgl, COUNT(a.id)::int AS n
      FROM generate_series(CURRENT_DATE - 6, CURRENT_DATE, INTERVAL '1 day') AS d
      LEFT JOIN accounts a ON a.created_at::date = d::date
      GROUP BY d ORDER BY d`,
  ]);

  const s = summary[0];
  const st = stockSum;
  const u = users[0];
  const sisaStok = st.stok - st.dipakai;
  const ratio = (n: number) => (s.total ? n / s.total : 0);
  const pct = (n: number) => `${Math.round(ratio(n) * 100)}% dari total`;
  const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const dayMax = Math.max(...daily.map((d) => d.n), 1);
  const usedPct = st.stok ? (st.dipakai / st.stok) * 100 : 0;

  const pipeline = [
    { label: "Belum ada status", n: s.kosong_n },
    { label: "Create", n: s.create_n },
    { label: "Otw", n: s.otw_n },
    { label: "Ready", n: s.ready_n },
    { label: "Sudah Masukin", n: s.masukin_n },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:h-[calc(100dvh-7.5rem)] xl:min-h-[46rem] xl:grid-cols-4 xl:grid-rows-[auto_auto_minmax(0,1fr)_minmax(0,1fr)]">
      <section className="card relative col-span-2 flex flex-col justify-between overflow-hidden p-5 sm:p-6 xl:row-span-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.22),transparent_70%)]"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{today}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Halo, {user.name}</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">Ringkasan status akun dan stock fruit.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {can.create(user) && (
              <Link href="/akun?new=1" className="btn-primary btn-sm">
                <Plus className="size-3.5" /> Tambah Akun
              </Link>
            )}
            <Link href="/stock" className="btn-outline btn-sm bg-transparent">
              Stock <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
          <div>
            <p className="text-xs text-[var(--muted)]">Total Akun</p>
            <p className="text-6xl font-semibold leading-none tracking-tight tabular-nums">{angka(s.total)}</p>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Lengkap semua" value={angka(s.lengkap_n)} />
            <Stat label="Baru 7 hari" value={angka(s.baru_n)} />
            <Stat label="Jenis tipe" value={angka(s.tipe_n)} />
            <Stat label="Rata² fruit/akun" value={s.avg_fruit.toLocaleString("id-ID", { maximumFractionDigits: 1 })} />
          </div>
        </div>
      </section>

      <StatTile label="Create" value={angka(s.create_n)} icon={Hammer} progress={ratio(s.create_n)} hint={pct(s.create_n)} />
      <StatTile label="Otw" value={angka(s.otw_n)} icon={Truck} progress={ratio(s.otw_n)} hint={pct(s.otw_n)} />
      <StatTile label="Ready" value={angka(s.ready_n)} icon={CircleCheck} progress={ratio(s.ready_n)} hint={pct(s.ready_n)} />
      <StatTile label="Sudah Masukin" value={angka(s.masukin_n)} icon={LogIn} progress={ratio(s.masukin_n)} hint={pct(s.masukin_n)} />

      <Panel title="Akun per Tipe" description="Berdasarkan tipe" icon={Shapes} className="col-span-2 sm:col-span-1">
        <BarList rows={perTipe as BarRow[]} />
      </Panel>
      <Panel title="Akun per Fruit" description="Akun yang punya fruit ini" icon={Cherry} className="col-span-2 sm:col-span-1">
        <BarList rows={perFruit as BarRow[]} />
      </Panel>
      <Panel title="Stok Menipis" description="Sisa paling sedikit" icon={PackageX} className="col-span-2 sm:col-span-1">
        {lowStock.length === 0 ? (
          <PanelEmpty>Stock fruit masih kosong.</PanelEmpty>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {lowStock.map((f) => (
              <li key={f.name} className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                <span className="truncate">{f.name}</span>
                <StockBadge sisa={f.sisa} prefix="Sisa " />
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="Akun Terbaru" description="Terakhir ditambahkan" icon={Clock} className="col-span-2 sm:col-span-1">
        {latest.length === 0 ? (
          <PanelEmpty>Belum ada data.</PanelEmpty>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {latest.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate font-medium">{r.nama_akun}</p>
                  <p className="truncate text-xs text-[var(--muted)]">
                    {[r.tipe, r.jml_fruit ? `${r.jml_fruit} fruit` : ""].filter(Boolean).join(" · ") || "-"}
                  </p>
                </div>
                <span className="shrink-0 text-xs tabular-nums text-[var(--muted-soft)]">{r.tgl}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Progres Status" description="Sebaran status semua akun" icon={ListChecks} className="col-span-2 sm:col-span-1">
        <BarList rows={pipeline} dense />
      </Panel>
      <Panel title="Ringkasan Stok" description="Stok fruit vs yang dipakai" icon={Boxes} className="col-span-2 sm:col-span-1">
        <div className="mb-1.5 flex justify-between text-xs text-[var(--muted)]">
          <span>Terpakai {Math.round(usedPct)}%</span>
          <span>{angka(st.dipakai)} / {angka(st.stok)}</span>
        </div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
          <div className="h-full rounded-full bg-[var(--fill-strong)]" style={{ width: `${usedPct}%` }} />
        </div>
        <div className="grid flex-1 grid-cols-2 content-start gap-2">
          <Stat label="Jenis fruit" value={angka(st.jenis)} />
          <Stat label="Total stok" value={angka(st.stok)} />
          <Stat label="Sisa stok" value={angka(sisaStok)} tone={sisaStok <= 0 ? "text-[var(--danger)]" : undefined} />
          <Stat label="Fruit habis" value={angka(st.habis)} tone={st.habis ? "text-[var(--danger)]" : undefined} />
        </div>
      </Panel>
      <Panel title="Aktivitas 7 Hari" description="Akun baru per hari" icon={Activity} className="col-span-2 sm:col-span-1">
        <div className="flex min-h-28 flex-1 items-end gap-2">
          {daily.map((d) => (
            <div key={d.tgl} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${d.tgl}: ${d.n} akun`}>
              <span className="text-[11px] font-semibold tabular-nums">{d.n || ""}</span>
              <div
                className={cn("w-full rounded-md", d.n ? "bg-[var(--fill-strong)]" : "bg-[var(--surface-hover)]")}
                style={{ height: `${Math.max(6, (d.n / dayMax) * 100)}%` }}
              />
              <span className="text-[11px] text-[var(--muted)]">{d.label}</span>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Tim & Akses" description="User dan izin Admin" icon={ShieldCheck} className="col-span-2 sm:col-span-1">
        <div className="grid flex-1 grid-cols-3 content-start gap-2">
          <Stat label="Total user" value={angka(u.total)} />
          <Stat label="SuperAdmin" value={angka(u.super_n)} />
          <Stat label="Admin" value={angka(u.admin_n)} />
          <Stat label="Boleh tambah" value={angka(u.create_n)} />
          <Stat label="Boleh hapus" value={angka(u.delete_n)} />
          <Stat label="Tanpa akses" value={angka(u.admin_n - Math.max(u.create_n, u.delete_n))} />
        </div>
      </Panel>
    </div>
  );
}
