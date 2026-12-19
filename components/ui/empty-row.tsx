import { Inbox } from "lucide-react";

export function EmptyRow({ colSpan, message }: { colSpan: number; message: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-14 text-center">
        <Inbox className="mx-auto mb-3 size-6 text-[var(--muted-soft)]" />
        <p className="text-sm text-[var(--muted)]">{message}</p>
      </td>
    </tr>
  );
}
