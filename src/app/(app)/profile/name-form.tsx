"use client";

import { useActionState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useSheet } from "@/components/ui/sheet";
import { DISPLAY_NAME_MAX } from "@/lib/users";
import { saveDisplayName, type FormState } from "./actions";

/** Display name form, shown in a sheet from the profile page. Closes on save. */
export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveDisplayName, {});
  const { close } = useSheet();

  useEffect(() => {
    if (state.saved) close();
  }, [state, close]);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="name" className="sr-only">
        Display name
      </label>
      <input
        id="name"
        name="name"
        // After an error the form keeps what was typed.
        key={state.value ?? name}
        defaultValue={state.value ?? name}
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
        ) : (
          "Other singers see this name next to your parts and edits."
        )}
      </p>
      <Button type="submit" size="big" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
