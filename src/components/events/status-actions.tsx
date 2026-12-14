"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";
import { ErrorBox } from "@/components/ui/states";
import type { AdminAction } from "@/lib/event-status";

const LABEL: Record<AdminAction, string> = {
  publish: "Publish to invitees",
  lock: "Lock the playlist now",
  start: "Start the show",
  end: "End the show",
};

const HINT: Record<AdminAction, string> = {
  publish: "Invitees can then join with the link, RSVP and suggest songs.",
  lock: "Closes suggestions before the deadline.",
  start: "Switches singers' phones to the live view.",
  end: "The event becomes view-only.",
};

/** The admin's next lifecycle step; the first action is the primary one. */
export function StatusActions({
  actions,
  action,
}: {
  actions: AdminAction[];
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  if (actions.length === 0) return null;
  return (
    <form action={formAction} className="flex flex-col gap-2">
      {state.error && <ErrorBox title={state.error} />}
      <div className="flex flex-wrap gap-2">
        {actions.map((a, i) => (
          <Button
            key={a}
            type="submit"
            name="action"
            value={a}
            variant={i === 0 ? "primary" : "ghost"}
            disabled={pending}
            aria-describedby={`hint-${a}`}
          >
            {LABEL[a]}
          </Button>
        ))}
      </div>
      {actions.map((a) => (
        <p key={a} id={`hint-${a}`} className="text-sm text-muted-foreground">
          {LABEL[a]}: {HINT[a]}
        </p>
      ))}
    </form>
  );
}
