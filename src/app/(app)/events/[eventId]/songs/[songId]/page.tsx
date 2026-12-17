import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { PartClaim } from "@/components/songs/part-claim";
import { ReviewControls } from "@/components/songs/review-controls";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { getDb } from "@/db";
import { getPool, isClaimable, type Claimant } from "@/lib/event-songs";
import { singerCan } from "@/lib/event-status";
import { loadEvent } from "@/lib/event-access";
import { CLAIM_LABEL, EVENT_SONG_LABEL, formatMinutes, PART_KIND_LABEL } from "@/lib/song-fields";
import { claimAction, reviewAction } from "../../../song-actions";

export const metadata: Metadata = { title: "Song" };

export default async function EventSongPage({
  params,
}: PageProps<"/events/[eventId]/songs/[songId]">) {
  const { eventId, songId } = await params;
  const { status, isAdmin, attendee, user } = await loadEvent(
    eventId,
    `/events/${eventId}/songs/${songId}`,
  );
  const pool = await getPool(getDb(), eventId);
  const entry = pool.find((s) => s.song.id === songId);
  if (!entry) notFound();
  const { song } = entry;
  const claimable = isClaimable(entry.status);
  const canClaim = claimable && Boolean(attendee) && singerCan("claimPart", status);

  const names = (claims: Claimant[]) =>
    claims
      .map(
        (c) =>
          `${c.userId === user.id ? "You" : (c.name ?? "Unnamed singer")}${c.level === "willing" ? ` (${CLAIM_LABEL.willing})` : ""}`,
      )
      .join(" · ");

  return (
    <PageStack>
      <BackLink href={`/events/${eventId}/songs`} label="Songs" />
      <PageTitle
        title={song.title}
        subtitle={[song.artist, formatMinutes(song.durationSeconds)].filter(Boolean).join(" · ")}
      />

      {!claimable && (
        <section className="flex flex-col gap-3 rounded-lg bg-surface px-3.5 py-3">
          <p>
            <span className="font-semibold">{EVENT_SONG_LABEL[entry.status]}.</span>{" "}
            {entry.status === "suggested"
              ? `Suggested by ${entry.suggestedBy === user.id ? "you" : (entry.suggesterName ?? "a singer")}. Parts can be claimed once the organizer accepts it.`
              : `The organizer said: “${entry.feedback}”`}
          </p>
          {isAdmin && ["draft", "open"].includes(status) && (
            <ReviewControls
              songTitle={song.title}
              action={reviewAction.bind(null, eventId, songId)}
            />
          )}
        </section>
      )}

      <section>
        <SectionLabel>Parts</SectionLabel>
        {entry.parts.length === 0 ? (
          <p className="rounded-lg bg-surface px-3.5 py-3 text-muted-foreground">
            No parts listed yet. Add them with Edit song below.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
            {entry.parts.map(({ part, claims }) => {
              const mine = claims.find((c) => c.userId === user.id)?.level ?? null;
              return (
                <li key={part.id} className="flex min-h-13 items-center gap-3 px-3.5 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-semibold">
                      {part.name}
                      {!part.required && (
                        <span className="font-normal text-muted-foreground"> · optional</span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                      {claims.length ? names(claims) : `${PART_KIND_LABEL[part.kind]} · Nobody yet`}
                    </span>
                  </span>
                  {canClaim && (
                    <PartClaim
                      partName={part.name}
                      songTitle={song.title}
                      mine={mine}
                      open={claims.length === 0}
                      action={claimAction.bind(null, eventId, part.id)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <SectionLabel>Prepare</SectionLabel>
        <List>
          <ListRow
            title="Lyrics, recording and tracks"
            subtitle={
              entry.completeness.missing.length
                ? `Missing ${entry.completeness.missing.join(", ")}`
                : "Everything is here"
            }
            trailing={`${entry.completeness.ready} of 4 ready`}
            href={`/songs/${songId}?event=${eventId}`}
          />
          <ListRow
            title="Edit song"
            subtitle="Title, parts and lyrics. Anyone can fix them."
            href={`/songs/${songId}/edit?event=${eventId}`}
          />
        </List>
      </section>
    </PageStack>
  );
}
