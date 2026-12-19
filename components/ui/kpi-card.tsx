import type { LucideIcon } from "lucide-react";
import { angka } from "@/lib/format";

export function KpiCard({ label, value, note, icon: Icon }: { label: string; value: number; note: string; icon: LucideIcon }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)]">
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
      </div>
      <p className="mt-2 text-[2rem] font-semibold leading-tight tracking-tight">{angka(value)}</p>
      <p className="mt-3 text-xs text-[var(--muted)]">{note}</p>
    </div>
  );
}
