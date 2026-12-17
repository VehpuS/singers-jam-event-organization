import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import {
  eventSongs,
  materials,
  partClaims,
  parts,
  songs,
  users,
  type ClaimLevel,
  type EventSong,
  type EventSongStatus,
  type Part,
  type Song,
} from "@/db/schema";
import type { Db } from "@/db/types";
import { singerCan } from "./event-status";
import { getEventView, StatusError, type EventView } from "./events";
import { assertCanAdminister, PermissionError } from "./permissions";
import { CLAIMABLE, completeness, type Completeness } from "./song-fields";

export interface Claimant {
  userId: string;
  name: string | null;
  level: ClaimLevel;
}

export interface PoolPart {
  part: Part;
  claims: Claimant[];
}

export interface PoolSong {
  song: Song;
  status: EventSongStatus;
  suggestedBy: string | null;
  suggesterName: string | null;
  feedback: string;
  createdAt: Date;
  parts: PoolPart[];
  completeness: Completeness;
  /** Required parts with at least one claimant, out of all required parts. */
  covered: number;
  required: number;
  /** Names of required parts nobody has claimed. */
  openParts: string[];
}

async function viewOrThrow(db: Db, eventId: string, userId: string, now = new Date()) {
  const view = await getEventView(db, eventId, userId, now);
  if (!view) throw new PermissionError("You aren't part of this event.");
  return view;
}

/** Every song in an event's pool with its parts, claims, coverage and materials score. */
export async function getPool(db: Db, eventId: string): Promise<PoolSong[]> {
  const rows = await db
    .select({ es: eventSongs, song: songs, suggesterName: users.name })
    .from(eventSongs)
    .innerJoin(songs, eq(songs.id, eventSongs.songId))
    .leftJoin(users, eq(users.id, eventSongs.suggestedBy))
    .where(eq(eventSongs.eventId, eventId))
    .orderBy(asc(eventSongs.createdAt));
  if (rows.length === 0) return [];
  const songIds = rows.map((r) => r.song.id);
  const [partRows, materialRows, claimRows] = await Promise.all([
    db.select().from(parts).where(inArray(parts.songId, songIds)).orderBy(asc(parts.position)),
    db
      .select({ songId: materials.songId, partId: materials.partId, kind: materials.kind })
      .from(materials)
      .where(inArray(materials.songId, songIds)),
    db
      .select({
        partId: partClaims.partId,
        userId: partClaims.userId,
        level: partClaims.level,
        name: users.name,
      })
      .from(partClaims)
      .innerJoin(users, eq(users.id, partClaims.userId))
      .where(eq(partClaims.eventId, eventId))
      .orderBy(asc(partClaims.createdAt)),
  ]);
  return rows.map(({ es, song, suggesterName }) => {
    const songParts = partRows.filter((p) => p.songId === song.id);
    const poolParts = songParts.map((part) => ({
      part,
      claims: claimRows
        .filter((c) => c.partId === part.id)
        .map(({ userId, name, level }) => ({ userId, name, level })),
    }));
    const requiredParts = poolParts.filter((p) => p.part.required);
    const open = requiredParts.filter((p) => p.claims.length === 0);
    return {
      song,
      status: es.status,
      suggestedBy: es.suggestedBy,
      suggesterName,
      feedback: es.feedback,
      createdAt: es.createdAt,
      parts: poolParts,
      completeness: completeness({
        lyrics: song.lyrics,
        parts: songParts,
        materials: materialRows.filter((m) => m.songId === song.id),
      }),
      covered: requiredParts.length - open.length,
      required: requiredParts.length,
      openParts: open.map((p) => p.part.name),
    };
  });
}

/** Most open first: fewest covered parts, by share, then by name. */
export function byCoverage(a: PoolSong, b: PoolSong) {
  const share = (s: PoolSong) => (s.required ? s.covered / s.required : 1);
  return share(b) - share(a) || a.song.title.localeCompare(b.song.title);
}

export function isClaimable(status: EventSongStatus) {
  return CLAIMABLE.includes(status);
}

/** A short "Needs Éponine" label for a song with open parts. */
export function needsLabel(s: Pick<PoolSong, "openParts" | "required">): string {
  if (s.openParts.length === 0) return s.required ? "Every part has a singer" : "No parts listed";
  if (s.openParts.length === s.required && s.required > 1) {
    return s.required === 2 ? "Needs both parts" : "Needs every part";
  }
  if (s.openParts.length <= 2) return `Needs ${s.openParts.join(" and ")}`;
  return `Needs ${s.openParts.length} parts`;
}

// ---------- Suggestions ----------

/** Who may add songs now: attendees while open; the admin while draft or open. */
function assertCanSuggest(view: EventView) {
  if (
    view.isAdmin ? ["draft", "open"].includes(view.status) : singerCan("suggestSong", view.status)
  )
    return;
  throw new StatusError(
    view.status === "draft"
      ? "Suggestions open when the organizer publishes the event."
      : "Suggestions are closed for this event.",
  );
}

/**
 * Adds a library song to an event. The admin's songs are accepted at once (a
 * seed); everyone else's wait for review.
 */
export async function suggestSong(
  db: Db,
  userId: string,
  eventId: string,
  songId: string,
  now = new Date(),
): Promise<EventSong> {
  const view = await viewOrThrow(db, eventId, userId, now);
  assertCanSuggest(view);
  const [song] = await db.select({ id: songs.id }).from(songs).where(eq(songs.id, songId));
  if (!song) throw new StatusError("That song isn't in the library any more.");
  const [row] = await db
    .insert(eventSongs)
    .values({
      eventId,
      songId,
      status: view.isAdmin ? "accepted" : "suggested",
      suggestedBy: userId,
      reviewedAt: view.isAdmin ? now : null,
    })
    .onConflictDoNothing()
    .returning();
  if (!row) throw new StatusError("That song is already in this event.");
  return row;
}

export async function eventSongIds(db: Db, eventId: string): Promise<Set<string>> {
  const rows = await db
    .select({ songId: eventSongs.songId })
    .from(eventSongs)
    .where(eq(eventSongs.eventId, eventId));
  return new Set(rows.map((r) => r.songId));
}

export type ReviewDecision = "accept" | "reject";

/** Admin: accepts a suggestion, or rejects it with feedback the suggester sees. */
export async function reviewSong(
  db: Db,
  userId: string,
  eventId: string,
  songId: string,
  decision: ReviewDecision,
  feedback: string,
  now = new Date(),
) {
  const view = await viewOrThrow(db, eventId, userId, now);
  assertCanAdminister(view.actor);
  if (!["draft", "open"].includes(view.status)) {
    throw new StatusError("The playlist is locked, so the song pool can't change.");
  }
  const text = feedback.trim();
  if (decision === "reject" && !text) {
    throw new StatusError("Say why, so the singer can find a better fit.");
  }
  if (text.length > 500) throw new StatusError("Keep the feedback under 500 characters.");
  const updated = await db
    .update(eventSongs)
    .set({
      status: decision === "accept" ? "accepted" : "rejected",
      feedback: decision === "reject" ? text : "",
      reviewedAt: now,
    })
    .where(
      and(
        eq(eventSongs.eventId, eventId),
        eq(eventSongs.songId, songId),
        inArray(eventSongs.status, ["suggested", "rejected"]),
      ),
    )
    .returning();
  if (!updated.length) throw new StatusError("That suggestion was already reviewed.");
}

// ---------- Claims ----------

async function claimTarget(db: Db, eventId: string, partId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(partId)) return null;
  const [row] = await db
    .select({ status: eventSongs.status })
    .from(parts)
    .innerJoin(
      eventSongs,
      and(eq(eventSongs.songId, parts.songId), eq(eventSongs.eventId, eventId)),
    )
    .where(eq(parts.id, partId));
  return row ?? null;
}

function assertClaimsOpen(view: EventView) {
  if (!view.attendee) throw new PermissionError("Join the event to claim parts.");
  if (!singerCan("claimPart", view.status)) {
    throw new StatusError(
      view.status === "draft"
        ? "Claims open when the organizer publishes the event."
        : "The playlist is locked, so claims can't change now.",
    );
  }
}

/**
 * Claims a part ("want to sing" or "willing to cover"), or changes the level
 * of a claim. Claims need an accepted song, except the suggester's own part,
 * picked in the same step as the suggestion (`ownSuggestion`).
 */
export async function claimPart(
  db: Db,
  userId: string,
  eventId: string,
  partId: string,
  level: ClaimLevel,
  now = new Date(),
  ownSuggestion = false,
) {
  const view = await viewOrThrow(db, eventId, userId, now);
  assertClaimsOpen(view);
  const target = await claimTarget(db, eventId, partId);
  if (!target) throw new StatusError("That part isn't in this event.");
  if (!isClaimable(target.status) && !(ownSuggestion && target.status === "suggested")) {
    throw new StatusError("You can claim parts once the organizer accepts the song.");
  }
  await db
    .insert(partClaims)
    .values({ eventId, partId, userId, level })
    .onConflictDoUpdate({
      target: [partClaims.eventId, partClaims.partId, partClaims.userId],
      set: { level },
    });
}

export async function withdrawClaim(
  db: Db,
  userId: string,
  eventId: string,
  partId: string,
  now = new Date(),
) {
  const view = await viewOrThrow(db, eventId, userId, now);
  assertClaimsOpen(view);
  await db
    .delete(partClaims)
    .where(
      and(
        eq(partClaims.eventId, eventId),
        eq(partClaims.partId, partId),
        eq(partClaims.userId, userId),
      ),
    );
}
