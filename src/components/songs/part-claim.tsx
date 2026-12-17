"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { ErrorBox } from "@/components/ui/states";
import type { ClaimLevel } from "@/db/schema";

interface PartClaimProps {
  partName: string;
  songTitle: string;
  /** The current user's claim on this part, if any. */
  mine: ClaimLevel | null;
  /** True when nobody has claimed the part yet. */
  open: boolean;
  action: (level: ClaimLevel | "withdraw") => Promise<ActionState>;
}

/** "Sing it" (or "Change") on a part row, opening the two-choice claim sheet. */
export function PartClaim({ partName, songTitle, mine, open, action }: PartClaimProps) {
  return (
    <Sheet
      title={`Sing ${partName}?`}
      subtitle={songTitle}
      trigger={(show) => (
        <Button
          type="button"
          variant={open && !mine ? "primary" : "ghost"}
          onClick={show}
          aria-haspopup="dialog"
          className="shrink-0 px-3"
        >
          {mine ? "Change" : "Sing it"}
          <span className="sr-only">: {partName}</span>
        </Button>
      )}
    >
      <ClaimChoices mine={mine} action={action} />
    </Sheet>
  );
}

function ClaimChoices({ mine, action }: Pick<PartClaimProps, "mine" | "action">) {
  const { close } = useSheet();
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const choose = (level: ClaimLevel | "withdraw") =>
    start(async () => {
      const result = await action(level);
      if (result.error) setError(result.error);
      else {
        setError(undefined);
        close();
      }
    });

  return (
    <div className="flex flex-col gap-2">
      {error && <ErrorBox title={error} />}
      <Button
        type="button"
        size="big"
        disabled={pending}
        aria-pressed={mine === "want"}
        onClick={() => choose("want")}
      >
        I want to sing it
      </Button>
      <Button
        type="button"
        size="big"
        variant="ghost"
        disabled={pending}
        aria-pressed={mine === "willing"}
        onClick={() => choose("willing")}
      >
        I can cover it if needed
      </Button>
      {mine && (
        <Button
          type="button"
          variant="link"
          disabled={pending}
          onClick={() => choose("withdraw")}
          className="text-bad"
        >
          Take my name off
        </Button>
      )}
      <p className="text-center text-sm text-muted-foreground">
        Everyone can see who sings each part.
      </p>
    </div>
  );
}
