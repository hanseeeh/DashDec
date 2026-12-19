import { Search } from "lucide-react";

export function SearchForm({ defaultValue, placeholder }: { defaultValue: string; placeholder: string }) {
  return (
    <form className="relative min-w-0 flex-1 sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-soft)]" />
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm outline-none placeholder:text-[var(--muted-soft)] focus:border-[var(--border-strong)] focus:shadow-[0_0_0_3px_var(--focus-halo)]"
      />
    </form>
  );
}
