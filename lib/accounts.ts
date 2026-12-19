export type Account = {
  id: number;
  nama_akun: string;
  password: string;
  is_create: boolean;
  is_otw: boolean;
  is_ready: boolean;
  is_masukin: boolean;
  tipe: string;
  fruits: string[];
  dibuat_oleh?: string | null;
  dibuat_pada?: string;
};

export const STATUS_FIELDS = [
  { key: "is_create", label: "Create" },
  { key: "is_otw", label: "Otw" },
  { key: "is_ready", label: "Ready" },
  { key: "is_masukin", label: "Sudah Masukin" },
] as const;

export const MAX_FRUITS = 100;

export function cleanFruits(values: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values.flatMap((v) => v.split(","))) {
    const v = raw.trim().slice(0, 60);
    const key = v.toLowerCase();
    if (v && !seen.has(key)) {
      seen.add(key);
      out.push(v);
    }
  }
  return out.slice(0, MAX_FRUITS);
}
