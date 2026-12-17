"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import type { ClaimLevel } from "@/db/schema";
import {
  claimPart,
  reviewSong,
  suggestSong,
  withdrawClaim,
  type ReviewDecision,
} from "@/lib/event-songs";
import { StatusError } from "@/lib/events";
import { PermissionError } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";
import { checkLink, parseSongValues, type SongErrors } from "@/lib/song-fields";
import { addMaterial, createSong } from "@/lib/songs";
import type { ActionState } from "./actions";

function messageOf(e: unknown): string {
  if (e instanceof PermissionError || e instanceof StatusError) return e.message;
  throw e;
}

const songsPath = (eventId: string) => `/events/${eventId}/songs`;

function refresh(eventId: string) {
  revalidatePath(`/events/${eventId}`, "layout");
}

/** Adds a library song to the event: a suggestion, or a seed when the admin does it. */
export async function suggestExistingAction(eventId: string, songId: string): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  try {
    await suggestSong(getDb(), user.id, eventId, songId);
  } catch (e) {
    return { error: messageOf(e) };
  }
  refresh(eventId);
  redirect(`${songsPath(eventId)}/${songId}`);
}

export interface NewSongState {
  errors?: SongErrors & { link?: string };
  error?: string;
  input?: Record<string, string>;
}

/**
 * Adds a new song to the library and suggests it in one step, with the
 * suggester's own part claimed and an optional recording or lyrics link.
 */
export async function suggestNewSongAction(
  eventId: string,
  _prev: NewSongState,
  form: FormData,
): Promise<NewSongState> {
  const input = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to suggest a song.", input };
  const parsed = parseSongValues(input);
  const linkRaw = (input.link ?? "").trim();
  const link = linkRaw ? checkLink(linkRaw) : null;
  if ("errors" in parsed || (link && "error" in link)) {
    return {
      errors: {
        ...("errors" in parsed ? parsed.errors : {}),
        ...(link && "error" in link ? { link: link.error } : {}),
      },
      input,
    };
  }
  const db = getDb();
  const actor = { userId: user.id, isAdmin: false };
  const mine = Number.parseInt(input.mine ?? "", 10);
  let songId: string;
  try {
    const { song, parts } = await createSong(db, actor, parsed.values);
    songId = song.id;
    await suggestSong(db, user.id, eventId, song.id);
    if (link && "url" in link) {
      const kind = /lyric/i.test(link.url) ? "lyrics" : "recording";
      await addMaterial(db, actor, { songId, partId: null, kind, url: link.url });
    }
    const part = Number.isInteger(mine) ? parts[mine] : undefined;
    if (part) await claimPart(db, user.id, eventId, part.id, "want", new Date(), true);
  } catch (e) {
    return { error: messageOf(e), input };
  }
  refresh(eventId);
  redirect(`${songsPath(eventId)}/${songId}`);
}

export async function claimAction(
  eventId: string,
  partId: string,
  level: ClaimLevel | "withdraw",
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  try {
    if (level === "withdraw") await withdrawClaim(getDb(), user.id, eventId, partId);
    else await claimPart(getDb(), user.id, eventId, partId, level);
  } catch (e) {
    return { error: messageOf(e) };
  }
  refresh(eventId);
  return { done: true };
}

export async function reviewAction(
  eventId: string,
  songId: string,
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  try {
    await reviewSong(
      getDb(),
      user.id,
      eventId,
      songId,
      String(form.get("decision")) as ReviewDecision,
      String(form.get("feedback") ?? ""),
    );
  } catch (e) {
    return { error: messageOf(e) };
  }
  refresh(eventId);
  return { done: true };
}
