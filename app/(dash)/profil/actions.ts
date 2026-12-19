"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export type FormState = { ok: boolean; msg: string } | null;

const USERNAME = /^[a-z0-9._]{3,32}$/;
const DATA_URL = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/;
const MAX_B64 = 400_000;

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const username = String(formData.get("username") ?? "").trim().toLowerCase();

  if (!name) return { ok: false, msg: "Nama wajib diisi." };
  if (!USERNAME.test(username)) return { ok: false, msg: "Username 3–32 karakter: huruf kecil, angka, titik, atau underscore." };

  const taken = await sql`SELECT 1 FROM users WHERE lower(username) = ${username} AND id <> ${user.id}`;
  if (taken.length) return { ok: false, msg: `Username "${username}" sudah dipakai.` };

  await sql`UPDATE users SET name = ${name}, username = ${username} WHERE id = ${user.id}`;
  revalidatePath("/", "layout");
  return { ok: true, msg: "Profil disimpan." };
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 6) return { ok: false, msg: "Password baru minimal 6 karakter." };
  if (next !== confirm) return { ok: false, msg: "Konfirmasi password tidak sama." };

  const [row] = await sql`SELECT password_hash FROM users WHERE id = ${user.id}`;
  if (!row || !(await bcrypt.compare(current, row.password_hash))) return { ok: false, msg: "Password lama salah." };
  if (await bcrypt.compare(next, row.password_hash)) return { ok: false, msg: "Password baru sama dengan yang lama." };

  await sql`UPDATE users SET password_hash = ${await bcrypt.hash(next, 10)} WHERE id = ${user.id}`;
  return { ok: true, msg: "Password berhasil diganti." };
}

export async function updateAvatar(dataUrl: string): Promise<FormState> {
  const user = await requireUser();
  const m = DATA_URL.exec(dataUrl);
  if (!m) return { ok: false, msg: "Format gambar tidak didukung." };
  if (m[2].length > MAX_B64) return { ok: false, msg: "Gambar terlalu besar." };

  await sql`UPDATE users SET avatar = ${m[2]}, avatar_type = ${m[1]}, avatar_v = avatar_v + 1 WHERE id = ${user.id}`;
  revalidatePath("/", "layout");
  return { ok: true, msg: "Foto profil diperbarui." };
}

export async function removeAvatar(): Promise<FormState> {
  const user = await requireUser();
  await sql`UPDATE users SET avatar = NULL, avatar_type = NULL WHERE id = ${user.id}`;
  revalidatePath("/", "layout");
  return { ok: true, msg: "Foto profil dihapus." };
}
