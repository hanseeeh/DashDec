"use client";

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
      <button type="submit" className="text-sm text-red-600 hover:underline">
        Hapus
      </button>
    </form>
  );
}
