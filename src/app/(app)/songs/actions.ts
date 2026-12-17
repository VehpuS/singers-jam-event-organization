"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import type { MaterialKind } from "@/db/schema";
import { PermissionError } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import {
  checkLink,
  checkUpload,
  LINK_KINDS,
  parseSongValues,
  type SongErrors,
} from "@/lib/song-fields";
import {
  addMaterial,
  getSong,
  libraryActor,
  removeMaterial,
  revertSong,
  updateSong,
} from "@/lib/songs";
import {
  deleteFile,
  newFileKey,
  presignUpload,
  storageConfigured,
  uploadedSize,
} from "@/lib/storage";

export interface SongFormState {
  errors?: SongErrors;
  error?: string;
  input?: Record<string, string>;
}

export interface MaterialState {
  error?: string;
  fieldError?: string;
  /** Count of links added, for the "Added." note. */
  done?: number;
  /** Bumped on every answer, so the form remounts with `input` as its values. */
  attempt?: number;
  /** What was typed, kept after an error. */
  input?: Record<string, string>;
}

const inputOf = (form: FormData) =>
  Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));

function messageOf(e: unknown): string {
  if (e instanceof PermissionError) return e.message;
  throw e;
}

/** Where to go back to: the event's song page when opened from one, else the library page. */
function backTo(songId: string, eventId: string | undefined) {
  return eventId && /^[0-9a-f-]{36}$/i.test(eventId)
    ? `/events/${eventId}/songs/${songId}`
    : `/songs/${songId}`;
}

function refreshSong(songId: string) {
  revalidatePath(`/songs/${songId}`, "layout");
  // Event song pages show parts and completeness too.
  revalidatePath("/events", "layout");
}

export async function updateSongAction(
  songId: string,
  eventId: string | undefined,
  _prev: SongFormState,
  form: FormData,
): Promise<SongFormState> {
  const input = inputOf(form);
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to save.", input };
  const parsed = parseSongValues(input);
  if ("errors" in parsed) return { errors: parsed.errors, input };
  try {
    await updateSong(getDb(), { userId: user.id, isAdmin: false }, songId, parsed.values);
  } catch (e) {
    return { error: messageOf(e), input };
  }
  refreshSong(songId);
  redirect(backTo(songId, eventId));
}

export async function addLinkAction(
  songId: string,
  prev: MaterialState,
  form: FormData,
): Promise<MaterialState> {
  const input = inputOf(form);
  const attempt = (prev.attempt ?? 0) + 1;
  const failed = (e: Pick<MaterialState, "error" | "fieldError">) => ({
    ...e,
    done: prev.done,
    attempt,
    input,
  });
  const user = await getCurrentUser();
  if (!user) return failed({ error: "Sign in again." });
  const kind = input.kind as (typeof LINK_KINDS)[number];
  if (!LINK_KINDS.includes(kind))
    return failed({ fieldError: "Choose what kind of link this is." });
  const link = checkLink(input.url ?? "");
  if ("error" in link) return failed({ fieldError: link.error });
  try {
    await addMaterial(
      getDb(),
      { userId: user.id, isAdmin: false },
      {
        songId,
        partId: input.partId || null,
        kind,
        url: link.url,
        label: (input.label ?? "").trim().slice(0, 80),
      },
    );
  } catch (e) {
    return failed({ error: messageOf(e) });
  }
  refreshSong(songId);
  return { done: (prev.done ?? 0) + 1, attempt };
}

export type UploadTicket =
  | { error: string }
  | { url: string; fields: Record<string, string>; key: string; kind: MaterialKind };

/** Checks a file before upload and returns a presigned POST for it. */
export async function requestUploadAction(
  songId: string,
  fileName: string,
  size: number,
): Promise<UploadTicket> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  if (!storageConfigured()) return { error: "Uploads aren't set up yet. Add a link instead." };
  const check = checkUpload(fileName, size);
  if (!check.ok) return { error: check.error };
  if (!(await getSong(getDb(), songId))) return { error: "That song no longer exists." };
  const key = newFileKey(songId, fileName);
  const post = await presignUpload(key, check.contentType);
  return { url: post.url, fields: post.fields, key, kind: check.kind };
}

/** Records an uploaded file once the browser has sent it to storage. */
export async function finishUploadAction(
  songId: string,
  key: string,
  fileName: string,
  partId: string | null,
): Promise<MaterialState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  // The key must be one this app made for this song.
  if (!key.startsWith(`songs/${songId}/`)) return { error: "That upload didn't match this song." };
  const check = checkUpload(fileName, 1);
  if (!check.ok) return { error: check.error };
  const size = await uploadedSize(key);
  if (size === null) return { error: "The upload didn't finish. Try again." };
  try {
    await addMaterial(
      getDb(),
      { userId: user.id, isAdmin: false },
      {
        songId,
        partId,
        kind: check.kind,
        fileKey: key,
        fileName: fileName.slice(-120),
        fileSize: size,
      },
    );
  } catch (e) {
    await deleteFile(key).catch(() => {});
    return { error: messageOf(e) };
  }
  refreshSong(songId);
  return { done: 1 };
}

export async function removeMaterialAction(songId: string, materialId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const removed = await removeMaterial(getDb(), { userId: user.id, isAdmin: false }, materialId);
  if (removed?.fileKey && storageConfigured()) await deleteFile(removed.fileKey).catch(() => {});
  refreshSong(songId);
}

export async function revertSongAction(songId: string, revisionId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  const db = getDb();
  await revertSong(db, await libraryActor(db, user.id), revisionId);
  refreshSong(songId);
}
