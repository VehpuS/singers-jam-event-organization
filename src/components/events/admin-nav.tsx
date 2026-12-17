import Link from "next/link";
import { cn } from "@/lib/utils";

const ITEMS = [
  { segment: "", label: "Setup" },
  { segment: "/attendees", label: "Attendees" },
  { segment: "/songs", label: "Songs" },
] as const;

type Segment = (typeof ITEMS)[number]["segment"];

/** Tabs between the admin pages of one event. */
export function AdminNav({ eventId, current }: { eventId: string; current: Segment }) {
  return (
    <nav aria-label="Event admin" className="flex gap-1 rounded-[10px] bg-neutral-soft p-[3px]">
      {ITEMS.map((item) => (
        <Link
          key={item.label}
          href={`/events/${eventId}/admin${item.segment}`}
          aria-current={current === item.segment ? "page" : undefined}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center rounded-lg px-3 text-[0.9375rem]",
            current === item.segment && "bg-surface font-semibold shadow-[0_1px_3px_var(--shadow)]",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
