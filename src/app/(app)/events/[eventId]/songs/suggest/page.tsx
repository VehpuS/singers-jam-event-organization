import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { SuggestExisting } from "@/components/songs/suggest-existing";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/list";
import { getDb } from "@/db";
import { eventSongIds } from "@/lib/event-songs";
import { singerCan } from "@/lib/event-status";
import { deadlinesOf, formatDay } from "@/lib/event-time";
import { loadEvent } from "@/lib/event-access";
import { MATERIAL_KIND_LABEL } from "@/lib/song-fields";
import { searchSongs } from "@/lib/songs";
import { suggestExistingAction } from "../../../song-actions";

export const metadata: Metadata = { title: "Suggest a song" };

export default async function SuggestSongPage({
  params,
  searchParams,
}: PageProps<"/events/[eventId]/songs/suggest">) {
  const { eventId } = await params;
  const { q: rawQ } = await searchParams;
  const q = typeof rawQ === "string" ? rawQ.trim().slice(0, 100) : "";
  const { event, status, isAdmin } = await loadEvent(eventId, `/events/${eventId}/songs/suggest`);
  const base = `/events/${eventId}/songs`;
  const canSuggest = isAdmin
    ? ["draft", "open"].includes(status)
    : singerCan("suggestSong", status);
  const db = getDb();
  const [matches, inEvent] = await Promise.all([searchSongs(db, q), eventSongIds(db, eventId)]);
  const verb = isAdmin ? "Add" : "Suggest";
  const newHref = `${base}/new${q ? `?title=${encodeURIComponent(q)}` : ""}`;

  return (
    <PageStack flow={false}>
      <BackLink href={base} label="Songs" />
      <PageTitle title={isAdmin ? "Add a song" : "Suggest a song"} />
      {!canSuggest ? (
        <p className="rounded-lg bg-surface px-3.5 py-3">Suggestions are closed for this event.</p>
      ) : (
        <>
          {(event.themeTitle || event.themeDescription) && (
            <section className="rounded-lg bg-accent-soft px-3.5 py-3">
              <p className="font-semibold">Theme: {event.themeTitle}</p>
              {event.themeDescription && (
                <p className="mt-0.5 text-[0.9375rem]">{event.themeDescription}</p>
              )}
            </section>
          )}

          <form role="search" action={`${base}/suggest`} className="flex gap-2">
            <label htmlFor="song-search" className="sr-only">
              Song title or show
            </label>
            <input
              id="song-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Song title or show"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-field-line bg-field px-3 text-base"
            />
            <Button type="submit" variant="ghost">
              Search
            </Button>
          </form>

          {q.length >= 2 && (
            <section>
              <SectionLabel>
                {matches.length ? "Already in the song library" : "Not in the song library yet"}
              </SectionLabel>
              {matches.length > 0 && (
                <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
                  {matches.map((m) => (
                    <li key={m.song.id} className="flex min-h-13 items-center gap-3 px-3.5 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block leading-snug font-semibold">{m.song.title}</span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {[
                            m.song.artist,
                            `${m.partCount} ${m.partCount === 1 ? "part" : "parts"}`,
                            m.materialKinds
                              .map((k) => MATERIAL_KIND_LABEL[k].toLowerCase())
                              .join(", "),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      {inEvent.has(m.song.id) ? (
                        <Link
                          href={`${base}/${m.song.id}`}
                          className="inline-flex min-h-11 items-center text-sm text-primary"
                        >
                          In this jam
                        </Link>
                      ) : (
                        <SuggestExisting
                          label={verb}
                          songTitle={m.song.title}
                          action={suggestExistingAction.bind(null, eventId, m.song.id)}
                        />
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <Link
            href={newHref}
            className="flex min-h-13 items-center gap-2 rounded-lg bg-surface px-3.5 py-3 font-semibold text-primary hover:bg-neutral-soft"
          >
            <Plus aria-hidden className="size-5" />
            {q ? `Add “${q}” as a new song` : "Add a new song"}
          </Link>
          {status === "open" && !isAdmin && (
            <p className="text-sm text-muted-foreground">
              Open until {formatDay(deadlinesOf(event).lock, event.timeZone)}. The organizer reviews
              each suggestion.
            </p>
          )}
        </>
      )}
    </PageStack>
  );
}
