import Link from "next/link";
import { Pencil } from "lucide-react";

export function EditLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Edit"
      title="Edit"
      className="flex size-8 items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
    >
      <Pencil className="size-4" strokeWidth={1.75} />
    </Link>
  );
}
