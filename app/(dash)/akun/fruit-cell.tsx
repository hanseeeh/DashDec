const SHOW = 2;

export function FruitCell({ fruits }: { fruits: string[] }) {
  if (!fruits.length) return <span className="text-[var(--muted-soft)]">-</span>;
  const rest = fruits.length - SHOW;
  return (
    <div className="flex min-w-0 items-center gap-1.5" title={fruits.join(", ")}>
      <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
        {fruits.slice(0, SHOW).map((f) => (
          <span key={f} className="min-w-0 max-w-32 truncate rounded-md bg-[var(--surface-hover)] px-2 py-0.5 text-xs font-medium">
            {f}
          </span>
        ))}
      </div>
      {rest > 0 && (
        <span className="shrink-0 rounded-md border border-[var(--border-strong)] px-1.5 py-0.5 text-xs text-[var(--muted)]">+{rest}</span>
      )}
    </div>
  );
}
