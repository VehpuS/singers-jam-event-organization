"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { DISPLAY_NAME_MAX } from "@/lib/users";
import { saveDisplayName, type FormState } from "./actions";

export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveDisplayName, {});
  return (
    <form action={action} className="flex flex-col gap-2 rounded-lg bg-surface p-3.5">
      <label htmlFor="name" className="text-sm font-semibold text-muted-foreground">
        Display name
      </label>
      <input
        id="name"
        name="name"
        defaultValue={name}
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="nickname"
        required
        aria-invalid={state.error ? true : undefined}
        aria-describedby="name-help"
        className="min-h-11 rounded-lg border border-field-line bg-field px-3 text-base"
      />
      <p id="name-help" aria-live="polite" className="text-sm text-muted-foreground">
        {state.error ? (
          <span className="text-bad">{state.error}</span>
        ) : state.saved ? (
          <span className="text-ok">Saved.</span>
        ) : (
          "Other singers see this name next to your parts and edits."
        )}
      </p>
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save name"}
      </Button>
    </form>
  );
}
