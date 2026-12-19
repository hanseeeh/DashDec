"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createUser, updateUser } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export type UserRow = {
  id: number;
  name: string;
  username: string;
  role: "superadmin" | "admin";
  can_create: boolean;
  can_delete: boolean;
  avatar_v?: number | null;
};

export function UserForm({ user }: { user?: UserRow }) {
  const [error, action] = useActionState(user ? updateUser : createUser, null);
  const [role, setRole] = useState(user?.role ?? "admin");

  return (
    <form action={action} className="card space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">{user ? "Edit User" : "Tambah User"}</h2>
        <p className="mt-0.5 text-xs text-[var(--muted)]">Atur data login dan akses user.</p>
      </div>
      {user && <input type="hidden" name="id" value={user.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Nama</label>
          <input name="name" className="input" defaultValue={user?.name} required />
        </div>
        <div>
          <label className="label">Username</label>
          <input name="username" className="input" defaultValue={user?.username} required />
        </div>
        <div>
          <label className="label">Password {user && <span className="font-normal text-[var(--muted-soft)]">(kosongkan jika tetap)</span>}</label>
          <input name="password" type="password" className="input" minLength={6} required={!user} autoComplete="new-password" />
        </div>
        <div>
          <label className="label">Role</label>
          <select name="role" className="input" value={role} onChange={(e) => setRole(e.target.value as UserRow["role"])}>
            <option value="admin">Admin</option>
            <option value="superadmin">SuperAdmin</option>
          </select>
        </div>
      </div>
      {role === "admin" && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-[var(--fill-strong)]" name="can_create" defaultChecked={user?.can_create} /> Akses Tambah data
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-[var(--fill-strong)]" name="can_delete" defaultChecked={user?.can_delete} /> Akses Hapus data
          </label>
        </div>
      )}
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
        <Link href="/users" className="btn-outline">Batal</Link>
        <SubmitButton>{user ? "Simpan Perubahan" : "Simpan"}</SubmitButton>
      </div>
    </form>
  );
}
