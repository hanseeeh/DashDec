"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createAccount, updateAccount } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";
import { FruitPicker, type FruitOption } from "./fruit-picker";

export function AccountForm({ account, fruitOptions }: { account?: Account; fruitOptions: FruitOption[] }) {
  const [error, action] = useActionState(account ? updateAccount : createAccount, null);

  return (
    <form action={action} className="card space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">{account ? "Edit Akun" : "Tambah Akun"}</h2>
        <p className="mt-0.5 text-xs text-[var(--muted)]">Isi data akun lalu simpan.</p>
      </div>
      {account && <input type="hidden" name="id" value={account.id} />}
      <div className="grid gap-4 sm:grid-cols-3">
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
      </div>
      <div>
        <label className="label">Fruit</label>
        <FruitPicker options={fruitOptions} defaultValue={account?.fruits} />
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {STATUS_FIELDS.map((s) => (
          <label key={s.key} className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-[var(--fill-strong)]" name={s.key} defaultChecked={account?.[s.key]} /> {s.label}
          </label>
        ))}
      </div>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
        <Link href="/akun" className="btn-outline">Batal</Link>
        <SubmitButton>{account ? "Simpan Perubahan" : "Simpan"}</SubmitButton>
      </div>
    </form>
  );
}
