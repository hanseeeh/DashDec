"use client";

import { Check } from "lucide-react";
import { useFormStatus } from "react-dom";

function Box({ on, disabled }: { on: boolean; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className={`flex size-5 items-center justify-center rounded-md border transition-colors ${
        on ? "border-[var(--fill-strong)] bg-[var(--fill-strong)] text-[var(--on-foreground)]" : "border-[var(--border-strong)] bg-[var(--surface)]"
      } ${disabled ? "cursor-default" : "cursor-pointer hover:border-[var(--foreground)]"} ${pending ? "opacity-50" : ""}`}
      aria-pressed={on}
    >
      {on && <Check className="size-3.5" strokeWidth={3} />}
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
