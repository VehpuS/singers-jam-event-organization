"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { deleteAccountAction, type FormState } from "../actions";

export function DeleteForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccountAction, {});
  return (
    <form action={action} className="flex flex-col gap-2 rounded-lg bg-surface p-3.5">
      <label htmlFor="confirm" className="text-sm font-semibold text-muted-foreground">
        Type delete to confirm
      </label>
      <input
        id="confirm"
        name="confirm"
        autoComplete="off"
        autoCapitalize="none"
        key={state.value ?? ""}
        defaultValue={state.value ?? ""}
        aria-invalid={state.error ? true : undefined}
        aria-describedby="confirm-error"
        className="min-h-11 rounded-lg border border-field-line bg-field px-3 text-base"
      />
      <p id="confirm-error" aria-live="polite" className="min-h-5 text-sm text-bad">
        {state.error}
      </p>
      <Button type="submit" variant="danger" size="big" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account"}
      </Button>
    </form>
  );
}
