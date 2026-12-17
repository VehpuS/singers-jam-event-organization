import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { SongForm } from "@/components/songs/song-form";
import { loadEvent } from "@/lib/event-access";
import { suggestNewSongAction } from "../../../song-actions";

export const metadata: Metadata = { title: "New song" };

export default async function NewEventSongPage({
  params,
  searchParams,
}: PageProps<"/events/[eventId]/songs/new">) {
  const { eventId } = await params;
  const { title } = await searchParams;
  const { isAdmin } = await loadEvent(eventId, `/events/${eventId}/songs/new`);
  return (
    <PageStack flow={false}>
      <BackLink href={`/events/${eventId}/songs/suggest`} label="Back" />
      <PageTitle
        title="New song"
        subtitle="It joins the shared song library, so it's ready for future jams too."
      />
      <SongForm
        mode="suggest"
        action={suggestNewSongAction.bind(null, eventId)}
        initial={{ title: typeof title === "string" ? title.slice(0, 120) : "" }}
        initialParts={[
          { name: "", kind: "voice", rangeNote: "", required: true },
          { name: "", kind: "voice", rangeNote: "", required: true },
        ]}
        submitLabel={isAdmin ? "Add song" : "Send suggestion"}
      />
    </PageStack>
  );
}
