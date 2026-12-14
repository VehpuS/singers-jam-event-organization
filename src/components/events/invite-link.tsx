"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/app/(app)/events/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/field";
import { ErrorBox } from "@/components/ui/states";

/** The invite link with Copy and Regenerate. */
export function InviteLink({
  url,
  regenerate,
}: {
  url: string;
  regenerate: () => Promise<ActionState>;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  return (
    <Card aria-labelledby="invite">
      <h2 id="invite" className="text-lg font-semibold">
        Invite link
      </h2>
      <label htmlFor="invite-url" className="sr-only">
        Invite link
      </label>
      <input
        id="invite-url"
        readOnly
        value={url}
        onFocus={(e) => e.currentTarget.select()}
        className="min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-base"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy link"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() => {
            if (
              !confirm(
                "Make a new link? The old link will stop working for anyone who hasn't joined yet.",
              )
            )
              return;
            start(async () => {
              const result = await regenerate();
              setError(result.error);
              setCopied(false);
            });
          }}
        >
          Regenerate
        </Button>
      </div>
      {error && <ErrorBox title={error} />}
      <p className="text-sm text-muted-foreground">
        Only people with this link can join. Regenerating stops the old link from working; people
        who already joined stay in.
      </p>
    </Card>
  );
}
