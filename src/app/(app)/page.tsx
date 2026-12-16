import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { PageStack } from "@/components/app-shell";
import { StatusChip } from "@/components/events/status-chip";
import { PageTitle } from "@/components/page-title";
import { buttonVariants } from "@/components/ui/button";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { EmptyState } from "@/components/ui/states";
import { getDb } from "@/db";
import { formatDate } from "@/lib/event-time";
import { listMyEvents } from "@/lib/events";
import { requireUser } from "@/lib/session";

export default async function HomePage() {
  const user = await requireUser("/");
  const firstName = user.name?.split(" ")[0];
  const events = await listMyEvents(getDb(), user.id);
  const newEvent = (
    <Link href="/events/new" className={buttonVariants({ variant: "ghost" })}>
      Create an event
    </Link>
  );

  return (
    <PageStack>
      <PageTitle title={firstName ? `Hi, ${firstName}` : "Hi"} subtitle="Your singer jams" />
      {events.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No events yet" action={newEvent}>
          When someone shares an invite link with you, the jam shows up here. Organizing one? Create
          it here.
        </EmptyState>
      ) : (
        <>
          <section>
            <SectionLabel>Events</SectionLabel>
            <List>
              {events.map(({ event, status, isAdmin }) => (
                <ListRow
                  key={event.id}
                  href={`/events/${event.id}`}
                  title={event.title}
                  subtitle={`${formatDate(event.date)} · ${event.startTime}${isAdmin ? " · You organize" : ""}`}
                  trailing={<StatusChip status={status} />}
                />
              ))}
            </List>
          </section>
          <div>{newEvent}</div>
        </>
      )}
    </PageStack>
  );
}
