import type { Metadata } from "next";
import { PageStack } from "@/components/app-shell";
import { EventForm } from "@/components/events/event-form";
import { PageTitle } from "@/components/page-title";
import { requireUser } from "@/lib/session";
import { createEventAction } from "../actions";

export const metadata: Metadata = { title: "New event" };

export default async function NewEventPage() {
  await requireUser("/events/new");
  return (
    <PageStack flow={false}>
      <PageTitle
        title="New event"
        subtitle="It stays a draft, visible only to you, until you publish it."
      />
      <EventForm action={createEventAction} submitLabel="Create draft" />
    </PageStack>
  );
}
