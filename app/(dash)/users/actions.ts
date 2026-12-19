"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";

function fields(formData: FormData) {
  const role = formData.get("role") === "superadmin" ? "superadmin" : "admin";
  return {
    name: String(formData.get("name") ?? "").trim(),
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    role,
    can_create: role === "superadmin" || formData.get("can_create") === "on",
    can_delete: role === "superadmin" || formData.get("can_delete") === "on",
  };
}

export async function createUser(_: string | null, formData: FormData) {
  await requireSuperAdmin();
  const f = fields(formData);
  if (!f.name || !f.username) return "Nama dan username wajib diisi.";
  if (f.password.length < 6) return "Password minimal 6 karakter.";

  const exists = await sql`SELECT 1 FROM users WHERE username = ${f.username}`;
  if (exists.length) return "Username sudah dipakai.";

  const hash = await bcrypt.hash(f.password, 10);
  await sql`
    INSERT INTO users (name, username, password_hash, role, can_create, can_delete)
    VALUES (${f.name}, ${f.username}, ${hash}, ${f.role}, ${f.can_create}, ${f.can_delete})`;
  revalidatePath("/users");
  redirect("/users");
}

export async function updateUser(_: string | null, formData: FormData) {
  const me = await requireSuperAdmin();
  const id = Number(formData.get("id"));
  const f = fields(formData);
  if (!f.name || !f.username) return "Nama dan username wajib diisi.";
  if (f.password && f.password.length < 6) return "Password minimal 6 karakter.";
  if (id === me.id && f.role !== "superadmin") return "Kamu tidak bisa menurunkan role akunmu sendiri.";

  const exists = await sql`SELECT 1 FROM users WHERE username = ${f.username} AND id <> ${id}`;
  if (exists.length) return "Username sudah dipakai.";

  await sql`
    UPDATE users SET name = ${f.name}, username = ${f.username}, role = ${f.role},
      can_create = ${f.can_create}, can_delete = ${f.can_delete}
    WHERE id = ${id}`;
  if (f.password) {
    const hash = await bcrypt.hash(f.password, 10);
    await sql`UPDATE users SET password_hash = ${hash} WHERE id = ${id}`;
  }
  revalidatePath("/", "layout");
  redirect("/users");
}

export async function togglePermission(formData: FormData) {
  await requireSuperAdmin();
  const id = Number(formData.get("id"));
  const field = formData.get("field");
  if (field === "can_create") {
    await sql`UPDATE users SET can_create = NOT can_create WHERE id = ${id} AND role = 'admin'`;
  } else if (field === "can_delete") {
    await sql`UPDATE users SET can_delete = NOT can_delete WHERE id = ${id} AND role = 'admin'`;
  }
  revalidatePath("/users");
}

export async function deleteUser(formData: FormData) {
  const me = await requireSuperAdmin();
  const id = Number(formData.get("id"));
  if (id === me.id) return;
  await sql`DELETE FROM users WHERE id = ${id}`;
  revalidatePath("/users");
}
