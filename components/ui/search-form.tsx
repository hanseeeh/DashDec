import Link from "next/link";
import { Search, X } from "lucide-react";
import { buildHref } from "@/lib/sort";

export function SearchForm({
  defaultValue,
  placeholder,
  path,
  keep = {},
}: {
  defaultValue: string;
  placeholder: string;
  path?: string;
  keep?: Record<string, string | undefined>;
}) {
  return (
    <form className="relative min-w-0 flex-1 sm:max-w-xs" role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-soft)]" />
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <input
        type="text"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-9 text-sm outline-none placeholder:text-[var(--muted-soft)] focus:border-[var(--border-strong)] focus:shadow-[0_0_0_3px_var(--focus-halo)]"
      />
      {defaultValue && path && (
        <Link
          href={buildHref(path, keep)}
          aria-label="Hapus pencarian"
          className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
        >
          <X className="size-3.5" />
        </Link>
      )}
    </form>
  );
}
