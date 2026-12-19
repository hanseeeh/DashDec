"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { cleanFruits } from "@/lib/accounts";

function parse(formData: FormData) {
  return {
    nama_akun: String(formData.get("nama_akun") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    is_create: formData.get("is_create") === "on",
    is_otw: formData.get("is_otw") === "on",
    is_ready: formData.get("is_ready") === "on",
    is_masukin: formData.get("is_masukin") === "on",
    tipe: String(formData.get("tipe") ?? "").trim(),
    fruits: cleanFruits(formData.getAll("fruits").map(String)),
  };
}

async function checkFruits(fruits: string[], accountId = 0) {
  if (!fruits.length) return { fruits, error: null };
  const rows = await sql`
    SELECT f.name, f.stock,
      (SELECT COUNT(*) FROM accounts a WHERE a.fruits @> ARRAY[f.name] AND a.id <> ${accountId})::int AS used
    FROM fruit_stock f WHERE f.name = ANY(${fruits})`;
  const byName = new Map(rows.map((r) => [r.name as string, r]));
  const unknown = fruits.filter((f) => !byName.has(f));
  if (unknown.length) return { fruits, error: `Fruit tidak ada di Stock Fruit: ${unknown.join(", ")}.` };
  const habis = fruits.filter((f) => byName.get(f)!.used >= byName.get(f)!.stock);
  if (habis.length) return { fruits, error: `Stok habis: ${habis.join(", ")}.` };
  return { fruits, error: null };
}

export async function createAccount(_: string | null, formData: FormData) {
  const user = await requireUser();
  if (!can.create(user)) return "Kamu tidak punya akses untuk menambah data.";

  const d = parse(formData);
  if (!d.nama_akun) return "Nama akun wajib diisi.";
  const { error } = await checkFruits(d.fruits);
  if (error) return error;

  await sql`
    INSERT INTO accounts (nama_akun, password, is_create, is_otw, is_ready, is_masukin, tipe, fruits, created_by)
    VALUES (${d.nama_akun}, ${d.password}, ${d.is_create}, ${d.is_otw}, ${d.is_ready}, ${d.is_masukin}, ${d.tipe}, ${d.fruits}, ${user.id})`;
  revalidatePath("/", "layout");
  redirect("/akun");
}

export async function updateAccount(_: string | null, formData: FormData) {
  const user = await requireUser();
  if (!can.update(user)) return "Hanya SuperAdmin yang bisa mengubah data.";

  const id = Number(formData.get("id"));
  const d = parse(formData);
  if (!d.nama_akun) return "Nama akun wajib diisi.";
  const { error } = await checkFruits(d.fruits, id);
  if (error) return error;

  await sql`
    UPDATE accounts SET nama_akun = ${d.nama_akun}, password = ${d.password},
      is_create = ${d.is_create}, is_otw = ${d.is_otw}, is_ready = ${d.is_ready}, is_masukin = ${d.is_masukin},
      tipe = ${d.tipe}, fruits = ${d.fruits}
    WHERE id = ${id}`;
  revalidatePath("/", "layout");
  redirect("/akun");
}

export async function toggleStatus(formData: FormData) {
  const user = await requireUser();
  if (!can.toggleStatus(user)) return;

  const id = Number(formData.get("id"));
  const field = formData.get("field");
  if (field === "is_create") await sql`UPDATE accounts SET is_create = NOT is_create WHERE id = ${id}`;
  else if (field === "is_otw") await sql`UPDATE accounts SET is_otw = NOT is_otw WHERE id = ${id}`;
  else if (field === "is_ready") await sql`UPDATE accounts SET is_ready = NOT is_ready WHERE id = ${id}`;
  else if (field === "is_masukin") await sql`UPDATE accounts SET is_masukin = NOT is_masukin WHERE id = ${id}`;
  revalidatePath("/", "layout");
}

export async function deleteAccount(formData: FormData) {
  const user = await requireUser();
  if (!can.delete(user)) return;

  await sql`DELETE FROM accounts WHERE id = ${Number(formData.get("id"))}`;
  revalidatePath("/", "layout");
}
