import type { Metadata } from "next";
import { AdminGuard } from "@/components/admin-guard";
import { PageStack } from "@/components/app-shell";
import { AdminNav } from "@/components/events/admin-nav";
import { EventForm } from "@/components/events/event-form";
import { InviteLink } from "@/components/events/invite-link";
import { StatusActions } from "@/components/events/status-actions";
import { StatusChip } from "@/components/events/status-chip";
import { PageTitle } from "@/components/page-title";
import { availableActions } from "@/lib/event-status";
import { DEADLINE_FIELDS, DURATION_FIELDS } from "@/lib/event-fields";
import { loadAdminEvent } from "@/lib/event-access";
import { siteOrigin } from "@/lib/origin";
import { regenerateInviteAction, statusAction, updateEventAction } from "../../actions";

export const metadata: Metadata = { title: "Event setup" };

export default async function EventSetupPage({ params }: PageProps<"/events/[eventId]/admin">) {
  const { eventId } = await params;
  const { user, view } = await loadAdminEvent(eventId, `/events/${eventId}/admin`);
  if (!view) return <AdminGuard actor={{ userId: user.id, isAdmin: false }}>{null}</AdminGuard>;
  const { event, status } = view;

  const initial: Record<string, string> = {
    title: event.title,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    timeZone: event.timeZone,
    venue: event.venue,
    themeTitle: event.themeTitle,
    themeDescription: event.themeDescription,
  };
  for (const k of [...DURATION_FIELDS, ...DEADLINE_FIELDS]) initial[k] = String(event[k]);

  return (
    <AdminGuard actor={view.actor}>
      <PageStack flow={false}>
        <PageTitle title={event.title} subtitle={<StatusChip status={status} />} />
        <AdminNav eventId={eventId} current="" />
        <section aria-label="Event stage" className="flex flex-col gap-2">
          <StatusActions
            actions={availableActions(status)}
            action={statusAction.bind(null, eventId)}
          />
        </section>
        <InviteLink
          url={`${await siteOrigin()}/i/${event.inviteToken}`}
          regenerate={regenerateInviteAction.bind(null, eventId)}
        />
        <EventForm
          action={updateEventAction.bind(null, eventId)}
          initial={initial}
          submitLabel="Save changes"
        />
      </PageStack>
    </AdminGuard>
  );
}
