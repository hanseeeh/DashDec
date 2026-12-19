import { CircleCheck, Database, Hammer, LogIn, Truck, type LucideIcon } from "lucide-react";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { KpiCard } from "@/components/ui/kpi-card";
import { Panel, PanelEmpty } from "@/components/ui/panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

type Row = { label: string; n: number };

function Breakdown({ rows }: { rows: Row[] }) {
  if (!rows.length) return <PanelEmpty>Belum ada data.</PanelEmpty>;
  const max = Math.max(...rows.map((r) => r.n), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="text-sm">
          <div className="mb-1.5 flex justify-between">
            <span>{r.label}</span>
            <span className="font-semibold">{angka(r.n)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--surface-hover)]">
            <div className="h-1.5 rounded-full bg-[var(--fill-strong)]" style={{ width: `${(r.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();

  const [summary, perTipe, perFruit, latest] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_create)::int AS create_n,
        COUNT(*) FILTER (WHERE is_otw)::int AS otw_n,
        COUNT(*) FILTER (WHERE is_ready)::int AS ready_n,
        COUNT(*) FILTER (WHERE is_masukin)::int AS masukin_n
      FROM accounts`,
    sql`SELECT COALESCE(NULLIF(tipe, ''), 'Tanpa tipe') AS label, COUNT(*)::int AS n FROM accounts GROUP BY 1 ORDER BY n DESC LIMIT 8`,
    sql`SELECT COALESCE(NULLIF(fruit, ''), 'Tanpa fruit') AS label, COUNT(*)::int AS n FROM accounts GROUP BY 1 ORDER BY n DESC LIMIT 8`,
    sql`SELECT id, nama_akun, tipe, fruit FROM accounts ORDER BY created_at DESC, id DESC LIMIT 5`,
  ]);

  const s = summary[0];
  const pct = (n: number) => (s.total ? `${Math.round((n / s.total) * 100)}% dari total akun` : "Belum ada akun");
  const kpis: { label: string; value: number; note: string; icon: LucideIcon }[] = [
    { label: "Total Akun", value: s.total, note: "Semua akun tercatat", icon: Database },
    { label: "Create", value: s.create_n, note: pct(s.create_n), icon: Hammer },
    { label: "Otw", value: s.otw_n, note: pct(s.otw_n), icon: Truck },
    { label: "Ready", value: s.ready_n, note: pct(s.ready_n), icon: CircleCheck },
    { label: "Sudah Masukin", value: s.masukin_n, note: pct(s.masukin_n), icon: LogIn },
  ];

  return (
    <div>
      <PageHeader title={`Halo, ${user.name}`} description="Ringkasan status akun hari ini." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Akun per Tipe" description="Jumlah akun berdasarkan tipe">
          <Breakdown rows={perTipe as Row[]} />
        </Panel>
        <Panel title="Akun per Fruit" description="Jumlah akun berdasarkan fruit">
          <Breakdown rows={perFruit as Row[]} />
        </Panel>
        <Panel title="Akun Terbaru" description="5 akun terakhir ditambahkan">
          {latest.length === 0 ? (
            <PanelEmpty>Belum ada data.</PanelEmpty>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {latest.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                  <span className="truncate font-medium">{r.nama_akun}</span>
                  <span className="shrink-0 text-xs text-[var(--muted)]">{[r.tipe, r.fruit].filter(Boolean).join(" · ") || "-"}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
