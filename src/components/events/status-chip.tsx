import { STATUS_LABEL } from "@/lib/event-status";
import type { EventStatus } from "@/lib/modes";
import { cn } from "@/lib/utils";

export function StatusChip({ status }: { status: EventStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-sm whitespace-nowrap",
        status === "live"
          ? "bg-ok-soft text-ok"
          : status === "draft"
            ? "bg-warn-soft text-warn"
            : "bg-accent-soft text-accent-ink",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
