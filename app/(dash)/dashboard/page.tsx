import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";

export const dynamic = "force-dynamic";

function Breakdown({ title, rows }: { title: string; rows: { label: string; n: number }[] }) {
  const max = Math.max(...rows.map((r) => r.n), 1);
  return (
    <div className="card p-5">
      <p className="mb-4 text-sm font-medium">{title}</p>
      {rows.length === 0 && <p className="text-sm text-neutral-400">Belum ada data.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.label} className="text-sm">
            <div className="mb-1 flex justify-between">
              <span>{r.label}</span>
              <span className="font-medium">{angka(r.n)}</span>
            </div>
            <div className="h-1.5 rounded bg-neutral-100">
              <div className="h-1.5 rounded bg-neutral-800" style={{ width: `${(r.n / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function DashboardPage() {
  await requireUser();

  const [summary, perTipe, perFruit, latest] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_create)::int AS create_n,
        COUNT(*) FILTER (WHERE is_otw)::int AS otw_n,
        COUNT(*) FILTER (WHERE is_ready)::int AS ready_n,
        COUNT(*) FILTER (WHERE is_masukin)::int AS masukin_n
      FROM accounts`,
    sql`
      SELECT COALESCE(NULLIF(tipe, ''), 'Tanpa tipe') AS label, COUNT(*)::int AS n
      FROM accounts GROUP BY 1 ORDER BY n DESC LIMIT 8`,
    sql`
      SELECT COALESCE(NULLIF(fruit, ''), 'Tanpa fruit') AS label, COUNT(*)::int AS n
      FROM accounts GROUP BY 1 ORDER BY n DESC LIMIT 8`,
    sql`SELECT id, nama_akun, tipe, fruit FROM accounts ORDER BY created_at DESC, id DESC LIMIT 5`,
  ]);

  const s = summary[0];
  const stats = [
    { label: "Total Akun", value: s.total },
    { label: "Create", value: s.create_n },
    { label: "Otw", value: s.otw_n },
    { label: "Ready", value: s.ready_n },
    { label: "Sudah Masukin", value: s.masukin_n },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {stats.map((st) => (
          <div key={st.label} className="card p-5">
            <p className="text-xs text-neutral-500">{st.label}</p>
            <p className="mt-1 text-2xl font-semibold">{angka(st.value)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown title="Akun per Tipe" rows={perTipe as { label: string; n: number }[]} />
        <Breakdown title="Akun per Fruit" rows={perFruit as { label: string; n: number }[]} />
      </div>

      <div className="card overflow-hidden">
        <p className="border-b border-neutral-200 px-4 py-3 text-sm font-medium">Akun Terbaru</p>
        <table className="w-full">
          <tbody className="divide-y divide-neutral-100">
            {latest.length === 0 && (
              <tr><td className="td text-neutral-400">Belum ada data.</td></tr>
            )}
            {latest.map((r) => (
              <tr key={r.id}>
                <td className="td font-medium">{r.nama_akun}</td>
                <td className="td text-neutral-500">{r.tipe || "-"}</td>
                <td className="td text-neutral-500">{r.fruit || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
