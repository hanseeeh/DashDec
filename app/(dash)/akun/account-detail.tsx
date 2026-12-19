"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, Pencil, X } from "lucide-react";
import { STATUS_FIELDS, type Account } from "@/lib/accounts";
import { cn } from "@/lib/utils";
import { PasswordCell } from "./password-cell";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 text-sm">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

const fmtDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";

export function AccountDetail({
  account,
  canEdit,
  trigger = "icon",
}: {
  account: Account;
  canEdit: boolean;
  trigger?: "icon" | "name";
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {trigger === "name" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title={account.nama_akun}
          className="block max-w-full cursor-pointer truncate text-left font-medium hover:underline"
        >
          {account.nama_akun}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Lihat detail"
          title="Lihat detail"
          className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
        >
          <Eye className="size-4" strokeWidth={1.75} />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby={`detail-${account.id}`}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-pop relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl text-left">
            <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-4">
              <div className="min-w-0">
                <h2 id={`detail-${account.id}`} className="truncate text-base font-semibold">{account.nama_akun}</h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">Detail akun</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="cursor-pointer rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              >
                <X className="size-4" />
              </button>
            </div>

            <dl className="divide-y divide-[var(--border)] overflow-y-auto px-5 pb-2">
              <Row label="Password"><PasswordCell value={account.password} /></Row>
              <Row label="Tipe">{account.tipe || <span className="text-[var(--muted-soft)]">-</span>}</Row>
              <Row label="Status">
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_FIELDS.map((s) => (
                    <span
                      key={s.key}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                        account[s.key] ? "bg-[var(--success)]/15 text-[var(--success)]" : "bg-[var(--surface-hover)] text-[var(--muted)]"
                      )}
                    >
                      {account[s.key] && <Check className="size-3" strokeWidth={3} />}
                      {s.label}
                    </span>
                  ))}
                </div>
              </Row>
              <Row label={`Fruit (${account.fruits.length})`}>
                {account.fruits.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {account.fruits.map((f) => (
                      <span key={f} className="rounded-md bg-[var(--surface-hover)] px-2 py-0.5 text-xs font-medium">{f}</span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[var(--muted-soft)]">-</span>
                )}
              </Row>
              <Row label="Dibuat oleh">{account.dibuat_oleh ?? "-"}</Row>
              <Row label="Dibuat pada">{fmtDate(account.dibuat_pada)}</Row>
            </dl>

            <div className="flex justify-end gap-2 border-t border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3">
              <button type="button" onClick={() => setOpen(false)} className="btn-outline">Tutup</button>
              {canEdit && (
                <Link href={`/akun?edit=${account.id}`} onClick={() => setOpen(false)} className="btn-primary">
                  <Pencil className="size-4" /> Edit
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
