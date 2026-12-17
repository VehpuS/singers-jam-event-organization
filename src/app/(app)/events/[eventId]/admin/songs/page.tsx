import type { Metadata } from "next";
import Link from "next/link";
import { Music } from "lucide-react";
import { AdminGuard } from "@/components/admin-guard";
import { PageStack } from "@/components/app-shell";
import { AdminNav } from "@/components/events/admin-nav";
import { PageTitle } from "@/components/page-title";
import { ReviewControls } from "@/components/songs/review-controls";
import { buttonVariants } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/list";
import { StackTable } from "@/components/ui/stack-table";
import { EmptyState } from "@/components/ui/states";
import { getDb } from "@/db";
import { byCoverage, getPool, isClaimable, type PoolSong } from "@/lib/event-songs";
import { loadAdminEvent } from "@/lib/event-access";
import { completenessSummary, formatMinutes } from "@/lib/song-fields";
import { reviewAction } from "../../../song-actions";

export const metadata: Metadata = { title: "Songs" };

export default async function AdminSongsPage({
  params,
}: PageProps<"/events/[eventId]/admin/songs">) {
  const { eventId } = await params;
  const { user, view } = await loadAdminEvent(eventId, `/events/${eventId}/admin/songs`);
  if (!view) return <AdminGuard actor={{ userId: user.id, isAdmin: false }}>{null}</AdminGuard>;
  const pool = await getPool(getDb(), eventId);
  const canReview = ["draft", "open"].includes(view.status);
  const waiting = pool.filter((s) => s.status === "suggested");
  const accepted = pool.filter((s) => isClaimable(s.status)).sort(byCoverage);
  const rejected = pool.filter((s) => s.status === "rejected");
  const songHref = (s: PoolSong) => `/events/${eventId}/songs/${s.song.id}`;
  const singers = (s: PoolSong) =>
    new Set(s.parts.flatMap((p) => p.claims.map((c) => c.userId))).size;

  return (
    <AdminGuard actor={view.actor}>
      <PageStack flow={false}>
        <PageTitle
          title="Songs"
          subtitle={`${accepted.length} accepted · ${waiting.length} waiting · ${rejected.length} rejected`}
        />
        <AdminNav eventId={eventId} current="/songs" />
        {canReview && (
          <Link
            href={`/events/${eventId}/songs/suggest`}
            className={buttonVariants({ variant: "ghost" }) + " self-start"}
          >
            Add a song
          </Link>
        )}

        {pool.length === 0 && (
          <EmptyState icon={Music} title="No songs yet">
            Seed a few songs for the theme. Singers can suggest more once you publish.
          </EmptyState>
        )}

        {waiting.length > 0 && (
          <section>
            <SectionLabel>Waiting for review · {waiting.length}</SectionLabel>
            <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
              {waiting.map((s) => (
                <li key={s.song.id} className="flex flex-col gap-2 px-3.5 py-3">
                  <Link
                    href={songHref(s)}
                    className="block min-h-11 content-center hover:underline"
                  >
                    <span className="block font-semibold">{s.song.title}</span>
                    <span className="block text-sm text-muted-foreground">
                      {[
                        s.song.artist,
                        `suggested by ${s.suggesterName ?? "a singer"}`,
                        s.parts.map((p) => p.part.name).join(", "),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </Link>
                  {canReview && (
                    <ReviewControls
                      songTitle={s.song.title}
                      action={reviewAction.bind(null, eventId, s.song.id)}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {accepted.length > 0 && (
          <section>
            <SectionLabel>Accepted · {accepted.length} · most covered first</SectionLabel>
            <StackTable
              caption="Accepted songs"
              rows={accepted}
              rowKey={(s) => s.song.id}
              columns={[
                {
                  key: "song",
                  label: "Song",
                  cell: (s) => (
                    <Link
                      href={songHref(s)}
                      className="block min-h-11 content-center hover:underline"
                    >
                      <span className="block font-semibold">{s.song.title}</span>
                      <span className="block text-sm text-muted-foreground">{s.song.artist}</span>
                    </Link>
                  ),
                },
                {
                  key: "parts",
                  label: "Parts covered",
                  cell: (s) =>
                    s.required
                      ? `${s.covered} of ${s.required}${s.openParts.length ? ` · ${s.openParts.join(", ")} open` : ""}`
                      : "No parts listed",
                },
                {
                  key: "materials",
                  label: "Materials",
                  cell: (s) => completenessSummary(s.completeness),
                },
                { key: "singers", label: "Singers", cell: singers, numeric: true },
                {
                  key: "min",
                  label: "Min",
                  cell: (s) => formatMinutes(s.song.durationSeconds).replace(" min", ""),
                  numeric: true,
                },
              ]}
            />
          </section>
        )}

        {rejected.length > 0 && (
          <section>
            <SectionLabel>Rejected · {rejected.length}</SectionLabel>
            <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
              {rejected.map((s) => (
                <li key={s.song.id} className="px-3.5 py-3">
                  <Link
                    href={songHref(s)}
                    className="inline-flex min-h-11 items-center font-semibold hover:underline"
                  >
                    {s.song.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    “{s.feedback}” · suggested by {s.suggesterName ?? "a singer"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </PageStack>
    </AdminGuard>
  );
}
