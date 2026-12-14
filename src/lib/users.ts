import { eq } from "drizzle-orm";
import { users } from "@/db/schema";
import type { Db } from "@/db/types";

export const DISPLAY_NAME_MAX = 60;

/** Trims and checks a display name. Returns the cleaned name or a problem to show. */
export function cleanDisplayName(input: string): { name: string } | { error: string } {
  const name = input.replace(/\s+/g, " ").trim();
  if (name.length === 0) return { error: "Enter a name." };
  if (name.length > DISPLAY_NAME_MAX) {
    return { error: `Keep it under ${DISPLAY_NAME_MAX} characters.` };
  }
  return { name };
}

/** A user changes their own display name. */
export async function updateDisplayName(db: Db, userId: string, name: string): Promise<void> {
  await db.update(users).set({ name }).where(eq(users.id, userId));
}

/**
 * Deletes a user's account. Their sessions, Google link and everything they
 * own go with it (foreign keys cascade). Their wiki-style edits stay, shown as
 * by a deleted user (revisions.editor_id is set to null).
 */
export async function deleteAccount(db: Db, userId: string): Promise<void> {
  await db.delete(users).where(eq(users.id, userId));
}

/** What other people see of a user: never the email, unless the viewer is the event admin. */
export function publicProfile(
  user: Pick<typeof users.$inferSelect, "id" | "name" | "image" | "email">,
  viewerIsAdmin: boolean,
) {
  return {
    id: user.id,
    name: user.name,
    image: user.image,
    ...(viewerIsAdmin ? { email: user.email } : {}),
  };
}
