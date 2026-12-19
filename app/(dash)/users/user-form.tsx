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
};

export function UserForm({ user }: { user?: UserRow }) {
  const [error, action] = useActionState(user ? updateUser : createUser, null);
  const [role, setRole] = useState(user?.role ?? "admin");

  return (
    <form action={action} className="card space-y-4 p-5">
      <p className="text-sm font-medium">{user ? "Edit User" : "Tambah User"}</p>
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
          <label className="label">Password {user && <span className="text-neutral-400">(kosongkan jika tetap)</span>}</label>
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
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="can_create" defaultChecked={user?.can_create} /> Akses Tambah data
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="can_delete" defaultChecked={user?.can_delete} /> Akses Hapus data
          </label>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <SubmitButton>{user ? "Simpan Perubahan" : "Simpan"}</SubmitButton>
        <Link href="/users" className="btn-outline">Batal</Link>
      </div>
    </form>
  );
}
