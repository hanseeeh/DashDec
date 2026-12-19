"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

const ICON_BTN = "flex size-7 cursor-pointer items-center justify-center rounded-md text-[var(--muted-soft)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]";

export function PasswordCell({ value }: { value: string }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!value) return <span className="text-[var(--muted-soft)]">-</span>;

  return (
    <div className="flex items-center gap-1">
      <span className="w-20 truncate font-mono text-[13px] tabular-nums">{show ? value : "••••••••"}</span>
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan" : "Lihat"} className={ICON_BTN}>
        {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
      <button
        type="button"
        aria-label="Salin"
        className={ICON_BTN}
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }}
      >
        {copied ? <Check className="size-3.5 text-[var(--success)]" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}
