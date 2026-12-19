import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { buildHref, type SortState } from "@/lib/sort";
import { cn } from "@/lib/utils";

export function SortTh({
  label,
  col,
  sort,
  path,
  params,
  className,
}: {
  label: string;
  col: string;
  sort: SortState;
  path: string;
  params: Record<string, string | undefined>;
  className?: string;
}) {
  const active = sort.key === col && sort.custom;
  const next = active && sort.dir === "asc" ? "desc" : "asc";
  const href = buildHref(path, { ...params, sort: col, dir: next, page: undefined });
  const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <th className={cn("th", className)} aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
      <Link
        href={href}
        scroll={false}
        title={`Urutkan ${label} ${next === "asc" ? "naik" : "turun"}`}
        className={cn(
          "group inline-flex items-center gap-1 rounded transition-colors hover:text-[var(--foreground)]",
          active && "text-[var(--foreground)]"
        )}
      >
        {label}
        <Icon className={cn("size-3.5 shrink-0", !active && "opacity-40 group-hover:opacity-100")} />
      </Link>
    </th>
  );
}
