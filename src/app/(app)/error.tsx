"use client";

import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { ErrorBox } from "@/components/ui/states";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageStack>
      <PageTitle title="Something went wrong" />
      <ErrorBox
        title="This page didn't load."
        action={
          <Button type="button" variant="link" onClick={() => reset()}>
            Try again
          </Button>
        }
      >
        Check your connection, then try again.
      </ErrorBox>
    </PageStack>
  );
}
