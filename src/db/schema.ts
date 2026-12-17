import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { EventStatus } from "@/lib/modes";

/**
 * A person who signed in with Google. Only the Google id (in `accounts`),
 * display name, email and avatar are stored. `name` is the display name: it
 * comes from Google on first sign-in and the user can change it.
 */
export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  // Required by the Auth.js adapter; set from Google's verified-email claim.
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/** Links a user to their Google account. `providerAccountId` is the Google id. */
export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<"oauth" | "oidc" | "email" | "webauthn">().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export type RevisionAction = "create" | "update" | "revert";

/**
 * Edit history for wiki-style content (songs, parts, materials, library
 * exercises). Each row holds the entity's full values after the edit, so
 * reverting to a revision means applying its snapshot. When the editor deletes
 * their account, `editorId` becomes null and the edit shows as by a deleted user.
 */
export const revisions = pgTable(
  "revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    editorId: text("editor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").$type<RevisionAction>().notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    revertedFrom: uuid("reverted_from"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("revisions_entity_idx").on(t.entityType, t.entityId, t.createdAt)],
);

export type Rsvp = "yes" | "maybe" | "no";

/**
 * A jam. The creator is its admin. Date and times are wall-clock values in the
 * event's time zone. Deadlines are stored as days before the start, so moving
 * the date moves them. `status` is what the admin set; the lock deadline is
 * applied on read (see src/lib/event-status.ts), so no scheduled job is needed.
 */
export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: text("admin_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  /** YYYY-MM-DD in `timeZone`. */
  date: text("date").notNull(),
  /** HH:MM in `timeZone`. */
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  timeZone: text("time_zone").notNull(),
  venue: text("venue").notNull().default(""),
  themeTitle: text("theme_title").notNull().default(""),
  themeDescription: text("theme_description").notNull().default(""),
  setupMinutes: integer("setup_minutes").notNull().default(15),
  warmupMinutes: integer("warmup_minutes").notNull().default(45),
  performanceMinutes: integer("performance_minutes").notNull().default(30),
  breakMinutes: integer("break_minutes").notNull().default(15),
  jamMinutes: integer("jam_minutes").notNull().default(90),
  lockDaysBefore: integer("lock_days_before").notNull().default(7),
  applicationsDaysBefore: integer("applications_days_before").notNull().default(7),
  // Column keeps its first name; the app calls it the surprise reveal deadline.
  revealDaysBefore: integer("waive_days_before").notNull().default(2),
  status: text("status").$type<EventStatus>().notNull().default("draft"),
  inviteToken: text("invite_token").notNull().unique(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

/**
 * A singer invited to an event (joined through its invite link), with their
 * RSVP and optional arrival and leave times (HH:MM, event time zone). Owned by
 * the singer: deleted with their account.
 */
export const attendees = pgTable(
  "attendees",
  {
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rsvp: text("rsvp").$type<Rsvp>(),
    arriveAt: text("arrive_at"),
    leaveAt: text("leave_at"),
    /** Per-category notification choices; used by add-notifications. */
    notifyOptIns: jsonb("notify_opt_ins").$type<Record<string, boolean>>().notNull().default({}),
    joinedAt: timestamp("joined_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.eventId, t.userId] }), index("attendees_user_idx").on(t.userId)],
);

export type PartKind = "voice" | "role";
/**
 * Links: recording (streaming or audio), video, lyrics, track (rehearsal
 * track, usually for one part), sheet. Files: sheet (PDF), musicxml, midi.
 */
export type MaterialKind =
  "recording" | "video" | "lyrics" | "track" | "sheet" | "musicxml" | "midi";

/**
 * A song in the shared, wiki-style library: any signed-in user may add and
 * edit songs, and every edit is recorded in `revisions`. Lyrics are kept as
 * plain text so phones and the shared screen can show them (private use).
 */
export const songs = pgTable(
  "songs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    /** The show for musical theatre, otherwise the artist. */
    artist: text("artist").notNull().default(""),
    composer: text("composer").notNull().default(""),
    durationSeconds: integer("duration_seconds"),
    tags: text("tags").array().notNull().default([]),
    lyrics: text("lyrics").notNull().default(""),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("songs_title_idx").on(t.title)],
);

/** A singable part of a song: a voice part (Alto) or a character role (Elphaba). */
export const parts = pgTable(
  "parts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    songId: uuid("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: text("kind").$type<PartKind>().notNull(),
    rangeNote: text("range_note").notNull().default(""),
    required: boolean("required").notNull().default(true),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("parts_song_idx").on(t.songId, t.position)],
);

/**
 * A preparation material for a song, or for one of its parts: a link, or an
 * uploaded file in object storage (`fileKey`). Audio and video are links only.
 */
export const materials = pgTable(
  "materials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    songId: uuid("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    partId: uuid("part_id").references(() => parts.id, { onDelete: "set null" }),
    kind: text("kind").$type<MaterialKind>().notNull(),
    label: text("label").notNull().default(""),
    url: text("url"),
    fileKey: text("file_key"),
    fileName: text("file_name"),
    fileSize: integer("file_size"),
    addedBy: text("added_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("materials_song_idx").on(t.songId)],
);

/**
 * suggested → accepted or rejected (with feedback). The playlist recommender
 * later marks accepted songs picked, and the lock marks picked songs locked.
 */
export type EventSongStatus = "suggested" | "accepted" | "rejected" | "picked" | "locked";

/** A song in one event's pool: suggested by a singer or seeded (accepted) by the admin. */
export const eventSongs = pgTable(
  "event_songs",
  {
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    songId: uuid("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    status: text("status").$type<EventSongStatus>().notNull(),
    suggestedBy: text("suggested_by").references(() => users.id, { onDelete: "set null" }),
    feedback: text("feedback").notNull().default(""),
    reviewedAt: timestamp("reviewed_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.eventId, t.songId] })],
);

export type ClaimLevel = "want" | "willing";

/** A singer's claim on one part of a song in one event. Visible to every attendee. */
export const partClaims = pgTable(
  "part_claims",
  {
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    partId: uuid("part_id")
      .notNull()
      .references(() => parts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    level: text("level").$type<ClaimLevel>().notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.eventId, t.partId, t.userId] }),
    index("part_claims_user_idx").on(t.userId),
  ],
);

export type User = typeof users.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Attendee = typeof attendees.$inferSelect;
export type Revision = typeof revisions.$inferSelect;
export type Song = typeof songs.$inferSelect;
export type Part = typeof parts.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type EventSong = typeof eventSongs.$inferSelect;
export type PartClaim = typeof partClaims.$inferSelect;
