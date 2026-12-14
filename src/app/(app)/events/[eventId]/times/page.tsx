import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageStack } from "@/components/app-shell";
import { TimesForm } from "@/components/events/times-form";
import { PageTitle } from "@/components/page-title";
import { singerCan } from "@/lib/event-status";
import { loadEvent } from "@/lib/event-access";
import { timesAction } from "../../actions";

export const metadata: Metadata = { title: "Your times" };

export default async function TimesPage({ params }: PageProps<"/events/[eventId]/times">) {
  const { eventId } = await params;
  const { event, status, attendee } = await loadEvent(eventId, `/events/${eventId}/times`);
  if (!attendee || !singerCan("setTimes", status)) notFound();

  return (
    <PageStack>
      <Link href={`/events/${eventId}`} className="inline-flex min-h-11 items-center text-primary">
        ‹ Event
      </Link>
      <PageTitle
        title="Your times"
        subtitle="Optional. The playlist puts your songs while you're there. The organizer sees the exact times; other singers only see “leaves early” or “arrives late”."
      />
      <TimesForm
        action={timesAction.bind(null, eventId)}
        startTime={event.startTime}
        endTime={event.endTime}
        arriveAt={attendee.arriveAt}
        leaveAt={attendee.leaveAt}
      />
    </PageStack>
  );
}
