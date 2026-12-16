import type { Rsvp } from "@/db/schema";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Rsvp; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "No" },
];

/** Yes / Maybe / No as three submit buttons; works without JavaScript. */
export function RsvpControl({
  current,
  action,
  disabled,
}: {
  current: Rsvp | null;
  action: (form: FormData) => Promise<void>;
  disabled?: boolean;
}) {
  return (
    <form action={action}>
      <fieldset disabled={disabled} className="flex rounded-[10px] bg-neutral-soft p-[3px]">
        <legend className="sr-only">Are you coming?</legend>
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="submit"
            name="rsvp"
            value={o.value}
            aria-pressed={current === o.value}
            className={cn(
              "min-h-11 flex-1 rounded-lg px-1 text-[0.9375rem]",
              current === o.value && "bg-surface font-semibold shadow-[0_1px_3px_var(--shadow)]",
            )}
          >
            {o.label}
          </button>
        ))}
      </fieldset>
    </form>
  );
}
