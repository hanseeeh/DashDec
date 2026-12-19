import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  icon: Icon,
  hint,
  progress,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: React.ReactNode;
  progress?: number;
  className?: string;
}) {
  return (
    <div className={cn("card flex min-w-0 flex-col justify-between gap-3 p-4", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-xs font-medium text-[var(--muted)]">{label}</p>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)]">
          <Icon className="size-3.5" strokeWidth={1.75} />
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-2xl font-semibold leading-none tracking-tight tabular-nums">{value}</p>
        {progress !== undefined && (
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--surface-hover)]">
            <div className="h-full rounded-full bg-[var(--fill-strong)]" style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} />
          </div>
        )}
        {hint && <p className="mt-2 truncate text-xs text-[var(--muted)]">{hint}</p>}
      </div>
    </div>
  );
}
