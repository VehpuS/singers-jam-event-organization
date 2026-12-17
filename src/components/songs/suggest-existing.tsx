"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";

/** "Suggest" (or "Add") next to a library match. */
export function SuggestExisting({
  label,
  songTitle,
  action,
}: {
  label: string;
  songTitle: string;
  action: () => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState<ActionState>(() => action(), {});
  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <Button
        type="submit"
        variant="ghost"
        disabled={pending}
        aria-label={`${label} ${songTitle}`}
        className="px-3"
      >
        {label}
      </Button>
      {state.error && (
        <p role="alert" className="text-sm text-bad">
          {state.error}
        </p>
      )}
    </form>
  );
}
