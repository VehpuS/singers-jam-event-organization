import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Shared empty, loading and error states (openspec/mocks/add-app-foundation/states.html).

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  /** Why it is empty. */
  children: React.ReactNode;
  /** The next step: a link or button. */
  action?: React.ReactNode;
  /** h1 when the empty state is the whole page. */
  as?: "h1" | "h2";
}

/** Says why something is empty and offers the next step. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  as: Heading = "h2",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-4 py-7 text-center">
      {Icon && <Icon aria-hidden className="size-9 text-muted-foreground" strokeWidth={1.5} />}
      <Heading className="text-lg font-semibold">{title}</Heading>
      <div className="max-w-xs text-[0.9375rem] text-muted-foreground">{children}</div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

interface ErrorBoxProps {
  /** What happened, e.g. "Couldn't save your claim." */
  title: string;
  /** How to recover. */
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Says what went wrong and how to recover. Announced to screen readers. */
export function ErrorBox({ title, children, action, className }: ErrorBoxProps) {
  return (
    <div
      role="alert"
      className={cn("rounded-lg border border-bad-line bg-bad-soft p-3.5", className)}
    >
      <p className="font-semibold text-bad">{title}</p>
      {children && <div className="mt-0.5 text-[0.9375rem]">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/**
 * Placeholder rows the size of real list rows, so nothing jumps when data
 * arrives. Hidden for the first 300 ms so quick loads don't flash.
 */
export function SkeletonList({ rows = 3, label }: { rows?: number; label: string }) {
  const widths = [60, 70, 50, 65, 55];
  return (
    <div aria-busy="true" aria-label={label} role="status" className="appear-late">
      <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex min-h-13 flex-col justify-center gap-2 px-3.5 py-3">
            <div className="skel" style={{ width: `${widths[i % widths.length]}%` }} />
            <div className="skel h-2.5" style={{ width: `${30 + ((i * 7) % 15)}%` }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
