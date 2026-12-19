"use client";

import { useState } from "react";

export function PasswordCell({ value }: { value: string }) {
  const [show, setShow] = useState(false);
  if (!value) return <span className="text-neutral-400">-</span>;

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono">{show ? value : "••••••••"}</span>
      <button type="button" onClick={() => setShow(!show)} className="text-xs text-neutral-500 hover:underline">
        {show ? "Sembunyi" : "Lihat"}
      </button>
      {show && (
        <button type="button" onClick={() => navigator.clipboard.writeText(value)} className="text-xs text-neutral-500 hover:underline">
          Salin
        </button>
      )}
    </div>
  );
}
