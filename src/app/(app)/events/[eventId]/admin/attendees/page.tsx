import type { Metadata } from "next";
import { Users } from "lucide-react";
import { AdminGuard } from "@/components/admin-guard";
import { PageStack } from "@/components/app-shell";
import { AdminNav } from "@/components/events/admin-nav";
import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { StackTable } from "@/components/ui/stack-table";
import { EmptyState } from "@/components/ui/states";
import { getDb } from "@/db";
import { listAttendees, type AttendeeRow } from "@/lib/events";
import { loadAdminEvent } from "@/lib/event-access";
import { removeAttendeeAction } from "../../../actions";

export const metadata: Metadata = { title: "Attendees" };

const RSVP_LABEL = { yes: "Coming", maybe: "Maybe", no: "Not coming" } as const;

export default async function AttendeesPage({
  params,
}: PageProps<"/events/[eventId]/admin/attendees">) {
  const { eventId } = await params;
  const { user, view } = await loadAdminEvent(eventId, `/events/${eventId}/admin/attendees`);
  if (!view) return <AdminGuard actor={{ userId: user.id, isAdmin: false }}>{null}</AdminGuard>;
  const { rows, counts } = await listAttendees(getDb(), user.id, eventId);
  const event = view.event;
  const others = rows.filter((r) => r.userId !== event.adminId);

  const times = (r: AttendeeRow) =>
    !r.arriveAt && !r.leaveAt
      ? "Whole evening"
      : `${r.arriveAt ?? event.startTime}–${r.leaveAt ?? event.endTime}`;

  return (
    <AdminGuard actor={view.actor}>
      <PageStack>
        <PageTitle
          title="Attendees"
          subtitle={`${counts.yes} coming · ${counts.maybe} maybe · ${counts.no} not coming · ${counts.none} no answer`}
        />
        <AdminNav eventId={eventId} current="/attendees" />
        {others.length === 0 ? (
          <EmptyState icon={Users} title="No one has joined yet">
            Share the invite link from Setup. People who open it and sign in appear here.
          </EmptyState>
        ) : (
          <StackTable
            caption="Attendees"
            rows={rows}
            rowKey={(r) => r.userId}
            columns={[
              {
                key: "name",
                label: "Singer",
                cell: (r) => (
                  <span>
                    <span className="block font-semibold">
                      {r.name ?? "Unnamed singer"}
                      {r.userId === event.adminId ? " (you)" : ""}
                    </span>
                    <span className="block text-sm break-all text-muted-foreground">{r.email}</span>
                  </span>
                ),
              },
              {
                key: "rsvp",
                label: "RSVP",
                cell: (r) => (r.rsvp ? RSVP_LABEL[r.rsvp] : "No answer"),
              },
              { key: "times", label: "Times", cell: times },
              {
                key: "remove",
                label: "Actions",
                cell: (r) =>
                  r.userId === event.adminId ? null : (
                    <form action={removeAttendeeAction.bind(null, eventId, r.userId)}>
                      <Button
                        type="submit"
                        variant="link"
                        className="text-bad"
                        aria-label={`Remove ${r.name ?? "this singer"}`}
                      >
                        Remove
                      </Button>
                    </form>
                  ),
              },
            ]}
          />
        )}
      </PageStack>
    </AdminGuard>
  );
}
