import {
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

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

export type User = typeof users.$inferSelect;
export type Revision = typeof revisions.$inferSelect;
