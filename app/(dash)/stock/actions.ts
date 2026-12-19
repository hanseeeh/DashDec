"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";

function parse(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim().slice(0, 60),
    stock: Number(formData.get("stock")),
  };
}

function invalid(d: { name: string; stock: number }) {
  if (!d.name) return "Nama fruit wajib diisi.";
  if (d.name.includes(",")) return "Nama fruit tidak boleh mengandung koma.";
  if (!Number.isInteger(d.stock) || d.stock < 0) return "Stok harus bilangan bulat 0 atau lebih.";
  return null;
}

export async function createFruit(_: string | null, formData: FormData) {
  const user = await requireUser();
  if (!can.create(user)) return "Kamu tidak punya akses untuk menambah data.";

  const d = parse(formData);
  const err = invalid(d);
  if (err) return err;

  const exists = await sql`SELECT 1 FROM fruit_stock WHERE lower(name) = lower(${d.name})`;
  if (exists.length) return `Fruit "${d.name}" sudah ada.`;

  await sql`INSERT INTO fruit_stock (name, stock) VALUES (${d.name}, ${d.stock})`;
  revalidatePath("/", "layout");
  redirect("/stock");
}

export async function updateFruit(_: string | null, formData: FormData) {
  const user = await requireUser();
  if (!can.update(user)) return "Hanya SuperAdmin yang bisa mengubah data.";

  const id = Number(formData.get("id"));
  const d = parse(formData);
  const err = invalid(d);
  if (err) return err;

  const [cur] = await sql`SELECT name FROM fruit_stock WHERE id = ${id}`;
  if (!cur) return "Fruit tidak ditemukan.";

  const exists = await sql`SELECT 1 FROM fruit_stock WHERE lower(name) = lower(${d.name}) AND id <> ${id}`;
  if (exists.length) return `Fruit "${d.name}" sudah ada.`;

  const [{ used }] = await sql`SELECT COUNT(*)::int AS used FROM accounts WHERE fruits @> ARRAY[${cur.name}]::text[]`;
  if (d.stock < used) return `Stok tidak boleh kurang dari yang sedang dipakai (${used} akun).`;

  await sql`UPDATE fruit_stock SET name = ${d.name}, stock = ${d.stock} WHERE id = ${id}`;
  if (cur.name !== d.name) {
    await sql`UPDATE accounts SET fruits = array_replace(fruits, ${cur.name}, ${d.name}) WHERE fruits @> ARRAY[${cur.name}]::text[]`;
  }
  revalidatePath("/", "layout");
  redirect("/stock");
}

export async function deleteFruit(formData: FormData) {
  const user = await requireUser();
  if (!can.delete(user)) return;

  const id = Number(formData.get("id"));
  await sql`
    DELETE FROM fruit_stock f WHERE f.id = ${id}
      AND NOT EXISTS (SELECT 1 FROM accounts a WHERE a.fruits @> ARRAY[f.name])`;
  revalidatePath("/", "layout");
}
