import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Panel({
  title,
  description,
  icon: Icon,
  className,
  children,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("card flex min-w-0 flex-col p-4 sm:p-5", className)}>
      <header className="mb-3 shrink-0">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          {Icon && <Icon className="size-4 shrink-0" strokeWidth={1.75} />}
          {title}
        </h2>
        {description && <p className="mt-0.5 text-xs text-[var(--muted)]">{description}</p>}
      </header>
      <div className="scroll-thin -mr-2 flex min-h-0 flex-1 flex-col overflow-y-auto pr-2">{children}</div>
    </section>
  );
}

export function PanelEmpty({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-1 items-center justify-center py-10 text-center text-sm text-[var(--muted)]">{children}</div>;
}
