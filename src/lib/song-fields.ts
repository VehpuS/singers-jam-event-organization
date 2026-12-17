/** Song, part and material rules, safe to import in client components. */
import type { ClaimLevel, EventSongStatus, MaterialKind, PartKind } from "@/db/schema";

export const PART_KIND_LABEL: Record<PartKind, string> = {
  voice: "Voice part",
  role: "Role",
};

export const CLAIM_LABEL: Record<ClaimLevel, string> = {
  want: "wants to sing",
  willing: "can cover",
};

export const EVENT_SONG_LABEL: Record<EventSongStatus, string> = {
  suggested: "Waiting for review",
  accepted: "Accepted",
  rejected: "Not this time",
  picked: "In the playlist",
  locked: "In the playlist",
};

/** Accepted songs and the ones the playlist later picks are open for claims. */
export const CLAIMABLE: readonly EventSongStatus[] = ["accepted", "picked", "locked"];

export const MATERIAL_KIND_LABEL: Record<MaterialKind, string> = {
  recording: "Recording",
  video: "Video",
  lyrics: "Lyrics",
  track: "Rehearsal track",
  sheet: "Sheet music",
  musicxml: "MusicXML",
  midi: "MIDI",
};

/** Kinds that can be added as a link. Audio and video are links only. */
export const LINK_KINDS = ["recording", "video", "lyrics", "track", "sheet"] as const;
export type LinkKind = (typeof LINK_KINDS)[number];

// ---------- Uploads ----------

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const UPLOAD_TYPES: Record<string, { kind: MaterialKind; contentType: string }> = {
  pdf: { kind: "sheet", contentType: "application/pdf" },
  xml: { kind: "musicxml", contentType: "application/vnd.recordare.musicxml+xml" },
  musicxml: { kind: "musicxml", contentType: "application/vnd.recordare.musicxml+xml" },
  mxl: { kind: "musicxml", contentType: "application/vnd.recordare.musicxml" },
  mid: { kind: "midi", contentType: "audio/midi" },
  midi: { kind: "midi", contentType: "audio/midi" },
};

const AUDIO_VIDEO = /^(mp3|m4a|wav|aac|ogg|oga|flac|aif|aiff|wma|opus|mp4|mov|m4v|webm|avi|mkv)$/;

export const UPLOAD_ACCEPT = Object.keys(UPLOAD_TYPES)
  .map((e) => `.${e}`)
  .join(",");

export type UploadCheck =
  { ok: true; kind: MaterialKind; contentType: string } | { ok: false; error: string };

/** Which uploads are allowed: PDF, MusicXML and MIDI, up to 10 MB. Audio and video go in as links. */
export function checkUpload(fileName: string, size: number): UploadCheck {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  if (AUDIO_VIDEO.test(ext)) {
    return {
      ok: false,
      error: "Audio and video can't be uploaded. Add them as a link (YouTube, Spotify, Drive).",
    };
  }
  const type = UPLOAD_TYPES[ext];
  if (!type) return { ok: false, error: "Upload sheet music as PDF, MusicXML or MIDI." };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: "Files can be up to 10 MB." };
  if (size <= 0) return { ok: false, error: "That file is empty." };
  return { ok: true, ...type };
}

// ---------- Song values ----------

export interface PartInput {
  /** Set for an existing part, so its claims and tracks stay attached. */
  id?: string;
  name: string;
  kind: PartKind;
  rangeNote: string;
  required: boolean;
}

export interface SongValues {
  title: string;
  artist: string;
  composer: string;
  durationSeconds: number | null;
  tags: string[];
  lyrics: string;
  parts: PartInput[];
}

export type SongErrors = Partial<Record<"title" | "minutes" | "parts" | "lyrics", string>>;

const UUID = /^[0-9a-f-]{36}$/i;

function parseParts(raw: string): PartInput[] | null {
  let list: unknown;
  try {
    list = JSON.parse(raw || "[]");
  } catch {
    return null;
  }
  if (!Array.isArray(list)) return null;
  const parts: PartInput[] = [];
  for (const p of list) {
    if (typeof p !== "object" || p === null) return null;
    const r = p as Record<string, unknown>;
    const name = String(r.name ?? "").trim();
    if (!name) continue;
    parts.push({
      id: typeof r.id === "string" && UUID.test(r.id) ? r.id : undefined,
      name: name.slice(0, 60),
      kind: r.kind === "role" ? "role" : "voice",
      rangeNote: String(r.rangeNote ?? "")
        .trim()
        .slice(0, 60),
      required: r.required !== false,
    });
  }
  return parts;
}

/** Checks the song form. Parts arrive as JSON in the `parts` field. */
export function parseSongValues(
  input: Record<string, string>,
): { values: SongValues } | { errors: SongErrors } {
  const errors: SongErrors = {};
  const title = (input.title ?? "").trim();
  if (!title) errors.title = "Give the song a title.";
  if (title.length > 120) errors.title = "Keep the title under 120 characters.";

  let durationSeconds: number | null = null;
  const minutes = (input.minutes ?? "").trim().replace(",", ".");
  if (minutes) {
    const m = Number(minutes);
    if (!Number.isFinite(m) || m <= 0 || m > 60) errors.minutes = "Enter minutes, like 3.5.";
    else durationSeconds = Math.round(m * 60);
  }

  const parts = parseParts(input.parts ?? "[]");
  if (!parts) errors.parts = "The parts list didn't arrive. Try again.";
  else if (parts.length > 30) errors.parts = "A song can have up to 30 parts.";

  const lyrics = (input.lyrics ?? "").replace(/\r\n/g, "\n").trim();
  if (lyrics.length > 20000) errors.lyrics = "Lyrics can be up to 20,000 characters.";

  if (Object.keys(errors).length > 0) return { errors };
  return {
    values: {
      title,
      artist: (input.artist ?? "").trim().slice(0, 120),
      composer: (input.composer ?? "").trim().slice(0, 120),
      durationSeconds,
      tags: [
        ...new Set(
          (input.tags ?? "")
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean),
        ),
      ].slice(0, 12),
      lyrics,
      parts: parts!,
    },
  };
}

export function formatMinutes(seconds: number | null): string {
  if (!seconds) return "";
  const m = seconds / 60;
  return `${Number.isInteger(m) ? m : m.toFixed(1)} min`;
}

export function minutesValue(seconds: number | null): string {
  if (!seconds) return "";
  const m = seconds / 60;
  return Number.isInteger(m) ? String(m) : m.toFixed(1);
}

/** A link a singer can open: http or https only. */
export function checkLink(raw: string): { url: string } | { error: string } {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { error: "Paste a full link, starting with https://" };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { error: "Paste a full link, starting with https://" };
  }
  return { url: url.toString() };
}

// ---------- Completeness ----------

export interface CompletenessInput {
  lyrics: string;
  parts: { id: string; required: boolean }[];
  materials: { kind: MaterialKind; partId: string | null }[];
}

export interface Completeness {
  /** 0 to 1, in quarters. */
  score: number;
  ready: number;
  missing: string[];
}

/**
 * Four equal checks: lyrics (text or a link), a reference recording, sheet
 * music or MusicXML, and a rehearsal track for every required part.
 */
export function completeness({ lyrics, parts, materials }: CompletenessInput): Completeness {
  const has = (kinds: MaterialKind[]) => materials.some((m) => kinds.includes(m.kind));
  const required = parts.filter((p) => p.required);
  const tracked = new Set(materials.filter((m) => m.kind === "track").map((m) => m.partId));
  const untracked = required.filter((p) => !tracked.has(p.id));
  const checks: [boolean, string][] = [
    [lyrics.trim().length > 0 || has(["lyrics"]), "lyrics"],
    [has(["recording", "video"]), "a recording"],
    [has(["sheet", "musicxml"]), "sheet music"],
    [
      required.length > 0 && untracked.length === 0,
      required.length === 0
        ? "parts with rehearsal tracks"
        : untracked.length === required.length
          ? "rehearsal tracks"
          : `tracks for ${untracked.length} ${untracked.length === 1 ? "part" : "parts"}`,
    ],
  ];
  const ready = checks.filter(([ok]) => ok).length;
  return { score: ready / 4, ready, missing: checks.filter(([ok]) => !ok).map(([, m]) => m) };
}

/** "No sheet music, no tracks", "Complete", or "Recording only", for list rows. */
export function completenessSummary(c: Completeness): string {
  if (c.ready === 4) return "Complete";
  if (c.ready === 0) return "No materials yet";
  return `No ${c.missing.map((m) => m.replace(/^a /, "")).join(", no ")}`;
}
