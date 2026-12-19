import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { angka } from "@/lib/format";

export function Pagination({ page, pages, total, href, unit }: { page: number; pages: number; total: number; href: (p: number) => string; unit: string }) {
  const nav = "flex size-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]";
  const off = "flex size-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted-soft)] opacity-50";
  return (
    <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--muted)]">
      <span>{angka(total)} {unit}</span>
      <div className="flex items-center gap-2">
        <span>Hal {page} / {pages}</span>
        {page > 1 ? <Link href={href(page - 1)} aria-label="Sebelumnya" className={nav}><ChevronLeft className="size-4" /></Link> : <span className={off}><ChevronLeft className="size-4" /></span>}
        {page < pages ? <Link href={href(page + 1)} aria-label="Berikutnya" className={nav}><ChevronRight className="size-4" /></Link> : <span className={off}><ChevronRight className="size-4" /></span>}
      </div>
    </div>
  );
}
