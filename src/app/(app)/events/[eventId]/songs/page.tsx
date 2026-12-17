import type { Metadata } from "next";
import Link from "next/link";
import { Music } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { buttonVariants } from "@/components/ui/button";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { EmptyState } from "@/components/ui/states";
import { getDb } from "@/db";
import { getPool, isClaimable, needsLabel, type PoolSong } from "@/lib/event-songs";
import { singerCan } from "@/lib/event-status";
import { deadlinesOf, formatDay } from "@/lib/event-time";
import { loadEvent } from "@/lib/event-access";
import { CLAIM_LABEL, EVENT_SONG_LABEL } from "@/lib/song-fields";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Songs" };

const VIEWS = [
  { key: "all", label: "All" },
  { key: "mine", label: "Mine" },
  { key: "open", label: "Open parts" },
] as const;
type View = (typeof VIEWS)[number]["key"];

export default async function EventSongsPage({
  params,
  searchParams,
}: PageProps<"/events/[eventId]/songs">) {
  const { eventId } = await params;
  const q = await searchParams;
  const view: View = VIEWS.some((v) => v.key === q.view) ? (q.view as View) : "all";
  const { event, status, isAdmin, user } = await loadEvent(eventId, `/events/${eventId}/songs`);
  const pool = await getPool(getDb(), eventId);
  const base = `/events/${eventId}/songs`;
  const canSuggest = isAdmin
    ? ["draft", "open"].includes(status)
    : singerCan("suggestSong", status);
  const lock = formatDay(deadlinesOf(event).lock, event.timeZone);

  const accepted = pool.filter((s) => isClaimable(s.status));
  const waiting = pool.filter((s) => s.status === "suggested");
  const row = (s: PoolSong, subtitle: React.ReactNode, trailing?: React.ReactNode) => (
    <ListRow
      key={s.song.id}
      href={`${base}/${s.song.id}`}
      title={s.song.title}
      subtitle={subtitle}
      trailing={trailing}
    />
  );
  const coverage = (s: PoolSong) => (s.required ? `${s.covered} of ${s.required}` : undefined);

  const myClaims = accepted
    .map((s) => ({
      s,
      parts: s.parts.filter((p) => p.claims.some((c) => c.userId === user.id)),
    }))
    .filter((x) => x.parts.length > 0);
  const mySuggestions = pool.filter((s) => s.suggestedBy === user.id && !isClaimable(s.status));
  const openSongs = accepted.filter((s) => s.openParts.length > 0);

  return (
    <PageStack>
      <BackLink href={`/events/${eventId}`} label={event.title} />
      <PageTitle
        title="Songs"
        subtitle={
          status === "open"
            ? `Suggestions and claims close ${lock}.`
            : status === "draft"
              ? "Seed songs for the theme before you publish."
              : "Suggestions and claims are closed."
        }
      />
      {canSuggest && (
        <Link href={`${base}/suggest`} className={buttonVariants({ size: "big" })}>
          {isAdmin ? "Add a song" : "Suggest a song"}
        </Link>
      )}

      <nav aria-label="Song views" className="flex gap-1 rounded-[10px] bg-neutral-soft p-[3px]">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={v.key === "all" ? base : `${base}?view=${v.key}`}
            aria-current={view === v.key ? "page" : undefined}
            className={cn(
              "flex min-h-11 flex-1 items-center justify-center rounded-lg px-2 text-[0.9375rem]",
              view === v.key && "bg-surface font-semibold shadow-[0_1px_3px_var(--shadow)]",
            )}
          >
            {v.label}
          </Link>
        ))}
      </nav>

      {view === "all" &&
        (pool.length === 0 ? (
          <EmptyState icon={Music} title="No songs yet">
            {canSuggest
              ? "Suggest a song that fits the theme. Others can then claim its parts."
              : "Nobody suggested a song for this jam."}
          </EmptyState>
        ) : (
          <>
            {accepted.length > 0 && (
              <section>
                <SectionLabel>Accepted · {accepted.length}</SectionLabel>
                <List>{accepted.map((s) => row(s, needsLabel(s), coverage(s)))}</List>
              </section>
            )}
            {waiting.length > 0 && (
              <section>
                <SectionLabel>Waiting for review · {waiting.length}</SectionLabel>
                <List>
                  {waiting.map((s) =>
                    row(
                      s,
                      `Suggested by ${s.suggestedBy === user.id ? "you" : (s.suggesterName ?? "a singer")}`,
                    ),
                  )}
                </List>
              </section>
            )}
          </>
        ))}

      {view === "mine" &&
        (myClaims.length === 0 && mySuggestions.length === 0 ? (
          <EmptyState icon={Music} title="Nothing of yours yet">
            Open a song and tap Sing it on a part, or suggest a song.
          </EmptyState>
        ) : (
          <>
            {myClaims.length > 0 && (
              <section>
                <SectionLabel>You sing</SectionLabel>
                <List>
                  {myClaims.map(({ s, parts }) =>
                    row(
                      s,
                      parts
                        .map(
                          (p) =>
                            `${p.part.name}${p.claims.find((c) => c.userId === user.id)?.level === "willing" ? ` (${CLAIM_LABEL.willing})` : ""}`,
                        )
                        .join(", "),
                      coverage(s),
                    ),
                  )}
                </List>
              </section>
            )}
            {mySuggestions.length > 0 && (
              <section>
                <SectionLabel>Your suggestions</SectionLabel>
                <List>
                  {mySuggestions.map((s) =>
                    row(
                      s,
                      s.status === "rejected" ? `“${s.feedback}”` : EVENT_SONG_LABEL[s.status],
                      s.status === "rejected" ? EVENT_SONG_LABEL.rejected : undefined,
                    ),
                  )}
                </List>
              </section>
            )}
          </>
        ))}

      {view === "open" &&
        (openSongs.length === 0 ? (
          <EmptyState icon={Music} title="Every part has a singer">
            {accepted.length
              ? "All parts on accepted songs are claimed. You can still add your name as a cover."
              : "Parts show up here once songs are accepted."}
          </EmptyState>
        ) : (
          <section>
            <SectionLabel>Songs that need singers</SectionLabel>
            <List>{openSongs.map((s) => row(s, needsLabel(s), coverage(s)))}</List>
          </section>
        ))}
    </PageStack>
  );
}
