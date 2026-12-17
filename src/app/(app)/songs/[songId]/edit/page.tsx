import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { SongForm } from "@/components/songs/song-form";
import { getDb } from "@/db";
import { requireUser } from "@/lib/session";
import { minutesValue } from "@/lib/song-fields";
import { getSong } from "@/lib/songs";
import { updateSongAction } from "../../actions";

export const metadata: Metadata = { title: "Edit song" };

export default async function EditSongPage({
  params,
  searchParams,
}: PageProps<"/songs/[songId]/edit">) {
  const { songId } = await params;
  const { event } = await searchParams;
  const eventId = typeof event === "string" && /^[0-9a-f-]{36}$/i.test(event) ? event : undefined;
  await requireUser(`/songs/${songId}/edit`);
  const detail = await getSong(getDb(), songId);
  if (!detail) notFound();
  const { song, parts } = detail;
  const back = eventId ? `/events/${eventId}/songs/${songId}` : `/songs/${songId}`;
  return (
    <PageStack flow={false}>
      <BackLink href={back} label={song.title} />
      <PageTitle
        title="Edit song"
        subtitle="The song library is shared, and every edit is kept in its history."
      />
      <SongForm
        mode="edit"
        action={updateSongAction.bind(null, songId, eventId)}
        initial={{
          title: song.title,
          artist: song.artist,
          composer: song.composer,
          minutes: minutesValue(song.durationSeconds),
          tags: song.tags.join(", "),
          lyrics: song.lyrics,
        }}
        initialParts={parts.map(({ id, name, kind, rangeNote, required }) => ({
          id,
          name,
          kind,
          rangeNote,
          required,
        }))}
        submitLabel="Save song"
      />
    </PageStack>
  );
}
