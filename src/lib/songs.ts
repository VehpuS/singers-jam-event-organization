import "server-only";
import { and, asc, eq, ilike, inArray, notInArray, or, sql } from "drizzle-orm";
import {
  events,
  materials,
  parts,
  songs,
  users,
  type Material,
  type MaterialKind,
  type Part,
  type Song,
} from "@/db/schema";
import type { Db } from "@/db/types";
import { PermissionError, type Actor } from "./permissions";
import { editShared, historyOf, revertShared } from "./revisions";
import { completeness, type SongValues } from "./song-fields";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const SONG = "song";
const MATERIAL = "material";

export interface MaterialRow extends Material {
  addedByName: string | null;
}

export interface SongDetail {
  song: Song;
  parts: Part[];
  materials: MaterialRow[];
}

/**
 * Library admins may revert edits. The library is shared across events, so
 * anyone who organizes an event counts.
 */
export async function libraryActor(db: Db, userId: string): Promise<Actor> {
  const [row] = await db
    .select({ id: events.id })
    .from(events)
    .where(eq(events.adminId, userId))
    .limit(1);
  return { userId, isAdmin: Boolean(row) };
}

export async function getSong(db: Db, songId: string): Promise<SongDetail | null> {
  if (!/^[0-9a-f-]{36}$/i.test(songId)) return null;
  const [song] = await db.select().from(songs).where(eq(songs.id, songId));
  if (!song) return null;
  const [partRows, materialRows] = await Promise.all([
    db.select().from(parts).where(eq(parts.songId, songId)).orderBy(asc(parts.position)),
    db
      .select({ material: materials, addedByName: users.name })
      .from(materials)
      .leftJoin(users, eq(users.id, materials.addedBy))
      .where(eq(materials.songId, songId))
      .orderBy(asc(materials.createdAt)),
  ]);
  return {
    song,
    parts: partRows,
    materials: materialRows.map((r) => ({ ...r.material, addedByName: r.addedByName })),
  };
}

export function songCompleteness(d: Pick<SongDetail, "song" | "parts" | "materials">) {
  return completeness({ lyrics: d.song.lyrics, parts: d.parts, materials: d.materials });
}

export interface SongMatch {
  song: Song;
  partCount: number;
  materialKinds: MaterialKind[];
}

/** Library songs whose title or artist contains `query`, for the suggest screen. */
export async function searchSongs(db: Db, query: string, limit = 8): Promise<SongMatch[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const rows = await db
    .select()
    .from(songs)
    .where(or(ilike(songs.title, like), ilike(songs.artist, like)))
    .orderBy(asc(songs.title))
    .limit(limit);
  if (rows.length === 0) return [];
  const ids = rows.map((s) => s.id);
  const [partCounts, kinds] = await Promise.all([
    db
      .select({ songId: parts.songId, n: sql<number>`count(*)::int` })
      .from(parts)
      .where(inArray(parts.songId, ids))
      .groupBy(parts.songId),
    db
      .selectDistinct({ songId: materials.songId, kind: materials.kind })
      .from(materials)
      .where(inArray(materials.songId, ids)),
  ]);
  return rows.map((song) => ({
    song,
    partCount: partCounts.find((p) => p.songId === song.id)?.n ?? 0,
    materialKinds: [
      ...(song.lyrics ? (["lyrics"] as MaterialKind[]) : []),
      ...kinds.filter((k) => k.songId === song.id && k.kind !== "lyrics").map((k) => k.kind),
    ],
  }));
}

// ---------- Writing (wiki-style, with history) ----------

async function snapshotOf(tx: Tx, songId: string) {
  const [song] = await tx.select().from(songs).where(eq(songs.id, songId));
  const partRows = await tx
    .select()
    .from(parts)
    .where(eq(parts.songId, songId))
    .orderBy(asc(parts.position));
  return {
    title: song.title,
    artist: song.artist,
    composer: song.composer,
    durationSeconds: song.durationSeconds,
    tags: song.tags,
    lyrics: song.lyrics,
    parts: partRows.map(({ id, name, kind, rangeNote, required }) => ({
      id,
      name,
      kind,
      rangeNote,
      required,
    })),
  };
}

/** Makes the song's parts match `list`: updates kept parts, adds new ones, removes the rest. */
async function syncParts(tx: Tx, songId: string, list: SongValues["parts"]) {
  const keep = list.map((p) => p.id).filter((id): id is string => Boolean(id));
  await tx
    .delete(parts)
    .where(
      keep.length
        ? and(eq(parts.songId, songId), notInArray(parts.id, keep))
        : eq(parts.songId, songId),
    );
  for (const [position, p] of list.entries()) {
    const values = {
      name: p.name,
      kind: p.kind,
      rangeNote: p.rangeNote,
      required: p.required,
      position,
    };
    if (p.id) {
      // Only parts of this song: an id from another song is ignored.
      const updated = await tx
        .update(parts)
        .set(values)
        .where(and(eq(parts.id, p.id), eq(parts.songId, songId)))
        .returning({ id: parts.id });
      if (updated.length) continue;
    }
    await tx.insert(parts).values({ ...values, songId, ...(p.id ? { id: p.id } : {}) });
  }
}

function songColumns(v: Omit<SongValues, "parts">) {
  return {
    title: v.title,
    artist: v.artist,
    composer: v.composer,
    durationSeconds: v.durationSeconds,
    tags: v.tags,
    lyrics: v.lyrics,
  };
}

/** Adds a song to the library. Returns the new song and its parts. */
export async function createSong(db: Db, actor: Actor | null, values: SongValues) {
  let created!: Song;
  const id = crypto.randomUUID();
  await editShared(db, actor, { entityType: SONG, entityId: id }, "create", async (tx) => {
    [created] = await tx
      .insert(songs)
      .values({ id, ...songColumns(values), createdBy: actor!.userId })
      .returning();
    await syncParts(
      tx,
      id,
      values.parts.map((p) => ({ ...p, id: undefined })),
    );
    return snapshotOf(tx, id);
  });
  const partRows = await db
    .select()
    .from(parts)
    .where(eq(parts.songId, id))
    .orderBy(asc(parts.position));
  return { song: created, parts: partRows };
}

export async function updateSong(db: Db, actor: Actor | null, songId: string, values: SongValues) {
  const [exists] = await db.select({ id: songs.id }).from(songs).where(eq(songs.id, songId));
  if (!exists) throw new PermissionError("That song no longer exists.");
  await editShared(db, actor, { entityType: SONG, entityId: songId }, "update", async (tx) => {
    await tx
      .update(songs)
      .set({ ...songColumns(values), updatedAt: new Date() })
      .where(eq(songs.id, songId));
    await syncParts(tx, songId, values.parts);
    return snapshotOf(tx, songId);
  });
}

export function songHistory(db: Db, songId: string) {
  return historyOf(db, { entityType: SONG, entityId: songId });
}

/** Admin only: puts a song and its parts back as they were in one revision. */
export async function revertSong(db: Db, actor: Actor | null, revisionId: string) {
  return revertShared(db, actor, revisionId, async (tx, snapshot, ref) => {
    if (ref.entityType !== SONG) throw new Error("That isn't a song edit.");
    const s = snapshot as unknown as SongValues;
    await tx
      .update(songs)
      .set({ ...songColumns(s), updatedAt: new Date() })
      .where(eq(songs.id, ref.entityId));
    await syncParts(tx, ref.entityId, s.parts);
  });
}

// ---------- Materials ----------

interface NewMaterial {
  songId: string;
  partId: string | null;
  kind: MaterialKind;
  label?: string;
  url?: string;
  fileKey?: string;
  fileName?: string;
  fileSize?: number;
}

/** Adds a link or an uploaded file to a song or one of its parts. */
export async function addMaterial(db: Db, actor: Actor | null, m: NewMaterial) {
  if (m.partId) {
    const [part] = await db
      .select({ id: parts.id })
      .from(parts)
      .where(and(eq(parts.id, m.partId), eq(parts.songId, m.songId)));
    if (!part) throw new PermissionError("That part isn't on this song any more.");
  }
  const id = crypto.randomUUID();
  await editShared(db, actor, { entityType: MATERIAL, entityId: id }, "create", async (tx) => {
    const [row] = await tx
      .insert(materials)
      .values({ id, ...m, label: m.label ?? "", addedBy: actor!.userId })
      .returning();
    return { ...row, createdAt: row.createdAt.toISOString() };
  });
  return id;
}

/** Removes a material. Only the person who added it may. Returns its file key, if any. */
export async function removeMaterial(db: Db, actor: Actor | null, materialId: string) {
  if (!actor) throw new PermissionError("Sign in to edit.");
  const [row] = await db.select().from(materials).where(eq(materials.id, materialId));
  if (!row) return null;
  if (row.addedBy !== actor.userId) {
    throw new PermissionError("Only the person who added this can remove it.");
  }
  await db.delete(materials).where(eq(materials.id, materialId));
  return row;
}

export async function getMaterial(db: Db, materialId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(materialId)) return null;
  const [row] = await db.select().from(materials).where(eq(materials.id, materialId));
  return row ?? null;
}
