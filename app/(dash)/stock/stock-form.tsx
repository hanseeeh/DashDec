"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createFruit, updateFruit } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export type FruitRow = { id: number; name: string; stock: number; used: number };

export function StockForm({ fruit }: { fruit?: FruitRow }) {
  const [error, action] = useActionState(fruit ? updateFruit : createFruit, null);

  return (
    <form action={action} className="card space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">{fruit ? "Edit Fruit" : "Tambah Fruit"}</h2>
        <p className="mt-0.5 text-xs text-[var(--muted)]">
          {fruit ? `Dipakai ${fruit.used} akun. Ganti nama otomatis ikut di semua akun.` : "Fruit ini nanti bisa dipilih di Data Akun."}
        </p>
      </div>
      {fruit && <input type="hidden" name="id" value={fruit.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div>
          <label className="label">Nama Fruit</label>
          <input name="name" className="input" defaultValue={fruit?.name} maxLength={60} required autoFocus />
        </div>
        <div>
          <label className="label">Stok</label>
          <input name="stock" type="number" min={fruit?.used ?? 0} step={1} className="input" defaultValue={fruit?.stock ?? 1} required />
        </div>
      </div>
      {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
        <Link href="/stock" className="btn-outline">Batal</Link>
        <SubmitButton>{fruit ? "Simpan Perubahan" : "Simpan"}</SubmitButton>
      </div>
    </form>
  );
}
