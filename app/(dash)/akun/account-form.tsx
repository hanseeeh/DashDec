"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createAccount, updateAccount } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";

export function AccountForm({ account }: { account?: Account }) {
  const [error, action] = useActionState(account ? updateAccount : createAccount, null);

  return (
    <form action={action} className="card space-y-4 p-5">
      <p className="text-sm font-medium">{account ? "Edit Akun" : "Tambah Akun"}</p>
      {account && <input type="hidden" name="id" value={account.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Nama Akun</label>
          <input name="nama_akun" className="input" defaultValue={account?.nama_akun} required />
        </div>
        <div>
          <label className="label">Password</label>
          <input name="password" className="input" defaultValue={account?.password} autoComplete="off" />
        </div>
        <div>
          <label className="label">Tipe</label>
          <input name="tipe" className="input" defaultValue={account?.tipe} />
        </div>
        <div>
          <label className="label">Fruit</label>
          <input name="fruit" className="input" defaultValue={account?.fruit} />
        </div>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        {STATUS_FIELDS.map((s) => (
          <label key={s.key} className="flex items-center gap-2">
            <input type="checkbox" name={s.key} defaultChecked={account?.[s.key]} /> {s.label}
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <SubmitButton>{account ? "Simpan Perubahan" : "Simpan"}</SubmitButton>
        <Link href="/akun" className="btn-outline">Batal</Link>
      </div>
    </form>
  );
}
