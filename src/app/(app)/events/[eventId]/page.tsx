import type { Metadata } from "next";
import { PageStack } from "@/components/app-shell";
import { RsvpControl } from "@/components/events/rsvp-control";
import { StatusChip } from "@/components/events/status-chip";
import { PageTitle } from "@/components/page-title";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { deadlinesOf, formatDate, formatDay } from "@/lib/event-time";
import { singerCan } from "@/lib/event-status";
import { availabilityLabel } from "@/lib/events";
import { loadEvent } from "@/lib/event-access";
import { rsvpAction } from "../actions";

export const metadata: Metadata = { title: "Event" };

export default async function EventHomePage({ params }: PageProps<"/events/[eventId]">) {
  const { eventId } = await params;
  const { event, status, isAdmin, attendee } = await loadEvent(eventId, `/events/${eventId}`);
  const d = deadlinesOf(event);
  const day = (at: Date) => formatDay(at, event.timeZone);
  const open = singerCan("suggestSong", status);

  return (
    <PageStack>
      <PageTitle
        title={event.title}
        subtitle={[formatDate(event.date), `${event.startTime}–${event.endTime}`, event.venue]
          .filter(Boolean)
          .join(" · ")}
      />
      <div>
        <StatusChip status={status} />
      </div>

      {attendee && singerCan("rsvp", status) && (
        <section className="flex flex-col gap-2">
          <SectionLabel>Are you coming?</SectionLabel>
          <RsvpControl current={attendee.rsvp} action={rsvpAction.bind(null, eventId)} />
        </section>
      )}

      {(event.themeTitle || event.themeDescription) && (
        <section>
          <SectionLabel>Theme</SectionLabel>
          <div className="rounded-lg bg-surface px-3.5 py-3">
            {event.themeTitle && <p className="font-semibold">{event.themeTitle}</p>}
            {event.themeDescription && (
              <p className="mt-1 whitespace-pre-line text-muted-foreground">
                {event.themeDescription}
              </p>
            )}
          </div>
        </section>
      )}

      <section>
        <SectionLabel>{open ? "Open now" : "Dates"}</SectionLabel>
        <List>
          <ListRow
            title="Songs and parts"
            subtitle={
              open
                ? `Suggest songs and claim parts until ${day(d.lock)}`
                : status === "draft"
                  ? `Seed songs for the theme · closes ${day(d.lock)}`
                  : `Closed ${day(d.lock)}`
            }
            href={`/events/${eventId}/songs`}
          />
          <ListRow
            title="Applications to perform"
            subtitle={
              open && new Date() < d.performanceApplications
                ? `Open until ${day(d.performanceApplications)}`
                : `Close ${day(d.performanceApplications)}`
            }
          />
        </List>
      </section>

      <section>
        <SectionLabel>You</SectionLabel>
        <List>
          {attendee && singerCan("setTimes", status) && (
            <ListRow
              title="Your times"
              subtitle={
                isAdmin
                  ? "Your own arrival and leave times"
                  : "Arriving late or leaving early? Tell the organizer."
              }
              trailing={availabilityLabel(attendee)}
              href={`/events/${eventId}/times`}
            />
          )}
          {isAdmin && (
            <ListRow
              title="Event setup"
              subtitle="Theme, time plan, deadlines, invite link, attendees"
              href={`/events/${eventId}/admin`}
            />
          )}
        </List>
      </section>
    </PageStack>
  );
}
