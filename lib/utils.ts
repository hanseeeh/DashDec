import { clsx, type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

export const roleLabel = (role: string) => (role === "superadmin" ? "SuperAdmin" : "Admin");

export const avatarUrl = (id: number, v: number | null | undefined) => (v ? `/avatar/${id}?v=${v}` : null);
