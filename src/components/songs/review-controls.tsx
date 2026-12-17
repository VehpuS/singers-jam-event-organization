"use client";

import { useActionState, useId, useState } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";
import { ErrorBox } from "@/components/ui/states";

/** Accept, or reject with feedback the singer will see (feedback is required). */
export function ReviewControls({
  songTitle,
  action,
}: {
  songTitle: string;
  action: (prev: ActionState, form: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [rejecting, setRejecting] = useState(false);
  const feedbackId = useId();

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {state.error && <ErrorBox title={state.error} />}
      {rejecting ? (
        <>
          <label htmlFor={feedbackId} className="text-sm font-semibold text-muted-foreground">
            Feedback for the singer (required to reject)
          </label>
          <textarea
            id={feedbackId}
            name="feedback"
            rows={3}
            maxLength={500}
            autoFocus
            className="w-full rounded-lg border border-field-line bg-field px-3 py-2 text-base"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              name="decision"
              value="reject"
              variant="danger"
              disabled={pending}
            >
              Reject with feedback
            </Button>
            <Button type="button" variant="ghost" onClick={() => setRejecting(false)}>
              Cancel
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            name="decision"
            value="accept"
            disabled={pending}
            aria-label={`Accept ${songTitle}`}
          >
            Accept
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setRejecting(true)}
            aria-label={`Reject ${songTitle}…`}
          >
            Reject…
          </Button>
        </div>
      )}
    </form>
  );
}
