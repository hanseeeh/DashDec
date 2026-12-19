import { angka } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StockBadge({ sisa, prefix = "" }: { sisa: number; prefix?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums",
        sisa <= 0
          ? "bg-[var(--danger)]/15 text-[var(--danger)]"
          : sisa <= 2
            ? "bg-[var(--warning)]/15 text-[var(--warning-text)]"
            : "bg-[var(--success)]/15 text-[var(--success)]"
      )}
    >
      {sisa <= 0 ? "Habis" : `${prefix}${angka(sisa)}`}
    </span>
  );
}
