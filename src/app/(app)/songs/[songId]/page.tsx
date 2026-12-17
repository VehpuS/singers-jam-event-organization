import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, FileDown } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { AddLink, UploadFile } from "@/components/songs/add-material";
import { Button } from "@/components/ui/button";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { getDb } from "@/db";
import { editorLabel } from "@/lib/revisions";
import { requireUser } from "@/lib/session";
import { formatMinutes, MATERIAL_KIND_LABEL } from "@/lib/song-fields";
import {
  getSong,
  libraryActor,
  songCompleteness,
  songHistory,
  type MaterialRow,
} from "@/lib/songs";
import { storageConfigured } from "@/lib/storage";
import {
  addLinkAction,
  finishUploadAction,
  removeMaterialAction,
  requestUploadAction,
  revertSongAction,
} from "../actions";

export const metadata: Metadata = { title: "Song materials" };

const when = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function SongPage({ params, searchParams }: PageProps<"/songs/[songId]">) {
  const { songId } = await params;
  const { event } = await searchParams;
  const eventId = typeof event === "string" && /^[0-9a-f-]{36}$/i.test(event) ? event : undefined;
  const user = await requireUser(`/songs/${songId}`);
  const db = getDb();
  const detail = await getSong(db, songId);
  if (!detail) notFound();
  const [history, actor] = await Promise.all([songHistory(db, songId), libraryActor(db, user.id)]);
  const { song, parts, materials } = detail;
  const c = songCompleteness(detail);
  const partOptions = parts.map((p) => ({ id: p.id, name: p.name }));
  const songMaterials = materials.filter((m) => !m.partId);

  const materialRow = (m: MaterialRow) => {
    const isFile = Boolean(m.fileKey);
    const href = isFile ? `/api/materials/${m.id}` : m.url!;
    return (
      <li key={m.id} className="flex min-h-13 items-center gap-3 px-3.5 py-2.5">
        <a
          href={href}
          {...(isFile ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 hover:underline"
        >
          {isFile ? (
            <FileDown aria-hidden className="size-5 shrink-0 text-primary" />
          ) : (
            <ExternalLink aria-hidden className="size-5 shrink-0 text-primary" />
          )}
          <span className="min-w-0">
            <span className="block leading-snug">
              {MATERIAL_KIND_LABEL[m.kind]}
              {m.label ? `: ${m.label}` : isFile ? `: ${m.fileName}` : ""}
            </span>
            <span className="block truncate text-sm text-muted-foreground">
              Added by {m.addedByName ?? "a singer"}
              {isFile ? "" : ` · ${new URL(m.url!).hostname.replace(/^www\./, "")}`}
            </span>
          </span>
        </a>
        {m.addedBy === user.id && (
          <form action={removeMaterialAction.bind(null, songId, m.id)}>
            <Button type="submit" variant="link" className="px-2 text-sm text-bad">
              Remove
            </Button>
          </form>
        )}
      </li>
    );
  };

  return (
    <PageStack flow={false}>
      <BackLink
        href={eventId ? `/events/${eventId}/songs/${songId}` : "/"}
        label={eventId ? song.title : "Events"}
      />
      <PageTitle
        title={song.title}
        subtitle={[song.artist, song.composer, formatMinutes(song.durationSeconds)]
          .filter(Boolean)
          .join(" · ")}
      />

      <section aria-label="Materials" className="rounded-lg bg-surface px-3.5 py-3">
        <p className="font-semibold">{c.ready} of 4 ready</p>
        <p className="text-[0.9375rem] text-muted-foreground">
          {c.missing.length
            ? `Still missing: ${c.missing.join(", ")}.`
            : "Lyrics, a recording, sheet music and a track for every part."}
        </p>
        {song.tags.length > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">Tags: {song.tags.join(", ")}</p>
        )}
      </section>

      <div className="grid gap-[22px] *:min-w-0 lg:grid-cols-2 lg:items-start landscape-phone:grid-cols-2">
        <div className="flex flex-col gap-[22px]">
          <section>
            <SectionLabel>Whole song</SectionLabel>
            {songMaterials.length ? (
              <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
                {songMaterials.map(materialRow)}
              </ul>
            ) : (
              <p className="rounded-lg bg-surface px-3.5 py-3 text-muted-foreground">
                No links or files yet.
              </p>
            )}
          </section>

          {parts.map((p) => {
            const list = materials.filter((m) => m.partId === p.id);
            return (
              <section key={p.id}>
                <SectionLabel>
                  {p.name}
                  {p.rangeNote ? ` · ${p.rangeNote}` : ""}
                  {p.required ? "" : " · optional"}
                </SectionLabel>
                {list.length ? (
                  <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
                    {list.map(materialRow)}
                  </ul>
                ) : (
                  <p className="rounded-lg bg-surface px-3.5 py-3 text-muted-foreground">
                    No rehearsal track yet.
                  </p>
                )}
              </section>
            );
          })}

          <section>
            <SectionLabel>Lyrics</SectionLabel>
            {song.lyrics ? (
              <details className="rounded-lg bg-surface px-3.5 py-3">
                <summary className="min-h-11 cursor-pointer content-center font-semibold text-primary">
                  Show lyrics
                </summary>
                <p className="mt-2 whitespace-pre-line">{song.lyrics}</p>
              </details>
            ) : (
              <p className="rounded-lg bg-surface px-3.5 py-3 text-muted-foreground">
                No lyrics yet. Paste them with Edit song, or add a lyrics link.
              </p>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-[22px]">
          <AddLink parts={partOptions} action={addLinkAction.bind(null, songId)} />
          <UploadFile
            parts={partOptions}
            enabled={storageConfigured()}
            requestUpload={requestUploadAction.bind(null, songId)}
            finishUpload={finishUploadAction.bind(null, songId)}
          />
          <List>
            <ListRow
              title="Edit song"
              subtitle="Title, parts and lyrics"
              href={`/songs/${songId}/edit${eventId ? `?event=${eventId}` : ""}`}
            />
          </List>
          <section>
            <SectionLabel>Edit history</SectionLabel>
            <ul className="divide-y divide-border overflow-hidden rounded-lg bg-surface">
              {history.map((h, i) => (
                <li key={h.id} className="flex min-h-13 items-center gap-3 px-3.5 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug">
                      {h.action === "create"
                        ? "Added"
                        : h.action === "revert"
                          ? "Restored"
                          : "Edited"}{" "}
                      by {editorLabel(h)}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {when(h.createdAt)} · “{String(h.snapshot.title ?? "")}”
                    </span>
                  </span>
                  {actor.isAdmin && i > 0 && (
                    <form action={revertSongAction.bind(null, songId, h.id)}>
                      <Button type="submit" variant="ghost" className="px-3 text-sm">
                        Restore
                      </Button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PageStack>
  );
}
