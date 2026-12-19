"use client";

import { Trash2 } from "lucide-react";

export function ConfirmDelete({
  action,
  id,
  message = "Yakin hapus data ini?",
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: number;
  message?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label="Hapus"
        title="Hapus"
        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--danger)]/10 hover:text-[var(--danger)]"
      >
        <Trash2 className="size-4" strokeWidth={1.75} />
      </button>
    </form>
  );
}
