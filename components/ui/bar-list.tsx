import { angka } from "@/lib/format";
import { PanelEmpty } from "./panel";

export type BarRow = { label: string; n: number };

export function BarList({ rows, total, dense }: { rows: BarRow[]; total?: number; dense?: boolean }) {
  if (!rows.length) return <PanelEmpty>Belum ada data.</PanelEmpty>;
  const max = total ?? Math.max(...rows.map((r) => r.n), 1);
  return (
    <ul className={dense ? "space-y-2" : "space-y-3"}>
      {rows.map((r) => (
        <li key={r.label} className="text-sm">
          <div className="mb-1 flex justify-between gap-3">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {angka(r.n)}
              {total !== undefined && <span className="font-normal text-[var(--muted)]"> / {angka(total)}</span>}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-hover)]">
            <div className="h-full rounded-full bg-[var(--fill-strong)]" style={{ width: `${max ? (r.n / max) * 100 : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
