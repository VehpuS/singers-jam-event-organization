"use client";

import { useActionState, useState } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { ErrorBox } from "@/components/ui/states";

type State = ActionState & { input?: Record<string, string> };

export function TimesForm({
  action,
  startTime,
  endTime,
  arriveAt,
  leaveAt,
}: {
  action: (prev: State, form: FormData) => Promise<State>;
  startTime: string;
  endTime: string;
  arriveAt: string | null;
  leaveAt: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const input = state.input;
  const [whole, setWhole] = useState(input ? input.whole === "on" : !arriveAt && !leaveAt);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error && <ErrorBox title={state.error} />}
      <label className="flex min-h-13 items-center justify-between gap-3 rounded-lg bg-surface px-3.5 py-3">
        <span>I&apos;m there the whole evening</span>
        <input
          type="checkbox"
          name="whole"
          checked={whole}
          onChange={(e) => setWhole(e.target.checked)}
          className="size-6 accent-primary"
        />
      </label>
      {!whole && (
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-3.5">
          <Field
            name="arriveAt"
            label="I arrive at"
            type="time"
            defaultValue={input?.arriveAt ?? arriveAt ?? startTime}
            hint={`The jam starts at ${startTime}.`}
          />
          <Field
            name="leaveAt"
            label="I leave at"
            type="time"
            defaultValue={input?.leaveAt ?? leaveAt ?? endTime}
            hint={`It ends at ${endTime}.`}
          />
        </div>
      )}
      <Button type="submit" size="big" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
