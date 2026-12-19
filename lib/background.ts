export const BG_COOKIE = "bg";

export type BgSettings = {
  color: string;
  colorTwo: string;
  animate: boolean;
  enabled: boolean;
  intensity: number;
};

export const DEFAULT_BG: BgSettings = { color: "a855f7", colorTwo: "6366f1", animate: true, enabled: true, intensity: 85 };

export const BG_PRESETS: { name: string; color: string; colorTwo: string }[] = [
  { name: "Ungu", color: "a855f7", colorTwo: "6366f1" },
  { name: "Laut", color: "22d3ee", colorTwo: "3b82f6" },
  { name: "Hutan", color: "34d399", colorTwo: "14b8a6" },
  { name: "Senja", color: "f97316", colorTwo: "ec4899" },
  { name: "Emas", color: "facc15", colorTwo: "f97316" },
  { name: "Mono", color: "e4e4e7", colorTwo: "71717a" },
];

const HEX = /^[0-9a-f]{6}$/;

export function parseBg(raw?: string): BgSettings {
  if (!raw) return DEFAULT_BG;
  const [c1, c2, a, e, i] = raw.toLowerCase().split(".");
  const n = Number(i);
  return {
    color: HEX.test(c1 ?? "") ? c1 : DEFAULT_BG.color,
    colorTwo: HEX.test(c2 ?? "") ? c2 : DEFAULT_BG.colorTwo,
    animate: a !== "0",
    enabled: e !== "0",
    intensity: Number.isFinite(n) ? Math.min(100, Math.max(20, Math.round(n))) : DEFAULT_BG.intensity,
  };
}

export function serializeBg(s: BgSettings) {
  return [s.color, s.colorTwo, s.animate ? 1 : 0, s.enabled ? 1 : 0, s.intensity].join(".");
}
