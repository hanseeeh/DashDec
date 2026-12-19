"use client";

import { useFormStatus } from "react-dom";

function Box({ on, disabled }: { on: boolean; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
        on ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white"
      } ${disabled ? "cursor-default" : "cursor-pointer hover:border-neutral-900"} ${pending ? "opacity-50" : ""}`}
      aria-pressed={on}
    >
      {on && "✓"}
    </button>
  );
}

export function StatusCheck({
  action,
  id,
  field,
  on,
  disabled,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: number;
  field: string;
  on: boolean;
  disabled: boolean;
}) {
  return (
    <form action={action} className="flex justify-center">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <Box on={on} disabled={disabled} />
    </form>
  );
}
