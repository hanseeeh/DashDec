"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette, RotateCcw } from "lucide-react";
import { BG_PRESETS, DEFAULT_BG } from "@/lib/background";
import { cn } from "@/lib/utils";
import { useBackground } from "./background-provider";

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5">
      <span className="min-w-0">
        <span className="block text-sm">{label}</span>
        {hint && <span className="block text-xs text-[var(--muted)]">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors",
          checked ? "bg-[var(--fill-strong)]" : "bg-[var(--border-strong)]"
        )}
      >
        <span className={cn("absolute top-0.5 size-4 rounded-full bg-[var(--on-foreground)] shadow transition-[left]", checked ? "left-[18px]" : "left-0.5")} />
      </button>
    </label>
  );
}

export function BackgroundSettings({ className }: { className?: string }) {
  const { settings, update } = useBackground();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activePreset = BG_PRESETS.find((p) => p.color === settings.color && p.colorTwo === settings.colorTwo);

  return (
    <div ref={box} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Pengaturan background"
        aria-expanded={open}
        title="Pengaturan background"
        className={cn(
          "flex size-9 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]",
          open && "bg-[var(--surface-hover)] text-[var(--foreground)]"
        )}
      >
        <Palette className="size-[18px]" strokeWidth={1.75} />
      </button>

      {open && (
        <div className="glass-pop absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">Background</p>
            <button
              type="button"
              onClick={() => update(DEFAULT_BG)}
              className="flex cursor-pointer items-center gap-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          </div>

          <Switch label="Tampilkan background" checked={settings.enabled} onChange={(enabled) => update({ enabled })} />

          <div className={cn("space-y-3 transition-opacity", !settings.enabled && "pointer-events-none opacity-40")}>
            <div>
              <p className="mb-2 mt-2 text-xs font-medium text-[var(--muted)]">Preset warna</p>
              <div className="grid grid-cols-6 gap-2">
                {BG_PRESETS.map((p) => {
                  const on = activePreset?.name === p.name;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      title={p.name}
                      aria-label={`Preset ${p.name}`}
                      onClick={() => update({ color: p.color, colorTwo: p.colorTwo })}
                      className={cn(
                        "relative flex aspect-square cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-[var(--background)] transition",
                        on ? "ring-2 ring-[var(--foreground)]" : "hover:scale-110"
                      )}
                      style={{ background: `linear-gradient(135deg, #${p.color}, #${p.colorTwo})` }}
                    >
                      {on && <Check className="size-3.5 text-white drop-shadow" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["color", "Warna dalam"],
                  ["colorTwo", "Warna luar"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1.5">
                  <input
                    type="color"
                    value={`#${settings[key]}`}
                    onChange={(e) => update({ [key]: e.target.value.slice(1).toLowerCase() })}
                    className="size-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="min-w-0">
                    <span className="block text-[11px] text-[var(--muted)]">{label}</span>
                    <span className="block font-mono text-xs uppercase">#{settings[key]}</span>
                  </span>
                </label>
              ))}
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[var(--muted)]">Intensitas</span>
                <span className="tabular-nums">{settings.intensity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={settings.intensity}
                onChange={(e) => update({ intensity: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[var(--fill-strong)]"
              />
            </div>

            <Switch label="Animasi" hint="Matikan kalau terasa berat" checked={settings.animate} onChange={(animate) => update({ animate })} />
          </div>
        </div>
      )}
    </div>
  );
}
