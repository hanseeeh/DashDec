"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type FruitOption = { name: string; stock: number; used: number };

export function FruitPicker({ options, defaultValue = [] }: { options: FruitOption[]; defaultValue?: string[] }) {
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const sisa = (o: FruitOption) => o.stock - (o.used - (defaultValue.includes(o.name) ? 1 : 0));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options.filter((o) => !q || o.name.toLowerCase().includes(q));
  }, [options, query]);

  const toggle = (name: string) => {
    setSelected((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]));
    setQuery("");
    inputRef.current?.focus();
  };

  const firstPickable = filtered.find((o) => !selected.includes(o.name) && sisa(o) > 0);

  return (
    <div>
      <div className="relative">
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-10 w-full cursor-text flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-1.5 transition focus-within:border-[var(--foreground)] focus-within:shadow-[0_0_0_3px_var(--focus-halo)]"
      >
        {selected.map((name) => (
          <span key={name} className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-hover)] py-0.5 pl-2 pr-1 text-xs font-medium">
            {name}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggle(name);
              }}
              aria-label={`Hapus ${name}`}
              className="flex size-4 cursor-pointer items-center justify-center rounded text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <X className="size-3" />
            </button>
            <input type="hidden" name="fruits" value={name} />
          </span>
        ))}
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (firstPickable) toggle(firstPickable.name);
            } else if (e.key === "Backspace" && !query && selected.length) {
              setSelected((cur) => cur.slice(0, -1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={selected.length ? "" : "Cari & pilih fruit dari stock"}
          className="h-7 min-w-40 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-[var(--muted-soft)]"
        />
        <ChevronDown className={cn("size-4 shrink-0 text-[var(--muted)] transition-transform", open && "rotate-180")} />
      </div>

      {open && (
        <div className="glass-pop absolute inset-x-0 top-full z-20 mt-1.5 max-h-64 overflow-y-auto rounded-xl p-1.5">
          {options.length === 0 ? (
            <p className="px-2.5 py-3 text-center text-sm text-[var(--muted)]">
              Stock fruit masih kosong.{" "}
              <Link href="/stock?new=1" onMouseDown={(e) => e.preventDefault()} className="font-medium text-[var(--foreground)] underline">
                Tambah dulu
              </Link>
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-2.5 py-3 text-center text-sm text-[var(--muted)]">Tidak ada fruit &ldquo;{query}&rdquo; di stock.</p>
          ) : (
            filtered.map((o) => {
              const isSel = selected.includes(o.name);
              const left = sisa(o);
              const disabled = !isSel && left <= 0;
              return (
                <button
                  key={o.name}
                  type="button"
                  disabled={disabled}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => toggle(o.name)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-[var(--surface-hover)]"
                  )}
                >
                  <span className={cn("flex size-4 shrink-0 items-center justify-center rounded border", isSel ? "border-[var(--fill-strong)] bg-[var(--fill-strong)] text-[var(--on-foreground)]" : "border-[var(--border-strong)]")}>
                    {isSel && <Check className="size-3" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 truncate">{o.name}</span>
                  <span className={cn("shrink-0 text-xs tabular-nums", left <= 0 ? "text-[var(--danger)]" : "text-[var(--muted)]")}>
                    {left <= 0 ? "Habis" : `Sisa ${left}`}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
      </div>
      <p className="mt-1 text-xs text-[var(--muted-soft)]">{selected.length} fruit dipilih · data dari Stock Fruit</p>
    </div>
  );
}
