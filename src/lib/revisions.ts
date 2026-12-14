import { and, desc, eq } from "drizzle-orm";
import { revisions, users, type Revision } from "@/db/schema";
import type { Db } from "@/db/types";
import { assertCanEditShared, assertCanRevert, type Actor } from "./permissions";

type Snapshot = Record<string, unknown>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export interface SharedEntityRef {
  entityType: string;
  entityId: string;
}

/**
 * Saves a change to a wiki-style entity and records it in the edit history,
 * in one transaction. `apply` writes the entity and returns its values after
 * the change.
 */
export async function editShared(
  db: Db,
  actor: Actor | null,
  ref: SharedEntityRef,
  action: "create" | "update",
  apply: (tx: Tx) => Promise<Snapshot>,
): Promise<Revision> {
  assertCanEditShared(actor);
  return db.transaction(async (tx) => {
    const snapshot = await apply(tx);
    const [row] = await tx
      .insert(revisions)
      .values({ ...ref, editorId: actor.userId, action, snapshot })
      .returning();
    return row;
  });
}

/**
 * Admin only: restores an entity to the values saved in one of its revisions,
 * and records the revert in its history. `restore` writes the snapshot back.
 */
export async function revertShared(
  db: Db,
  actor: Actor | null,
  revisionId: string,
  restore: (tx: Tx, snapshot: Snapshot, ref: SharedEntityRef) => Promise<void>,
): Promise<Revision> {
  assertCanRevert(actor);
  return db.transaction(async (tx) => {
    const [target] = await tx.select().from(revisions).where(eq(revisions.id, revisionId));
    if (!target) throw new Error("That version no longer exists.");
    const ref = { entityType: target.entityType, entityId: target.entityId };
    await restore(tx, target.snapshot, ref);
    const [row] = await tx
      .insert(revisions)
      .values({
        ...ref,
        editorId: actor.userId,
        action: "revert",
        snapshot: target.snapshot,
        revertedFrom: target.id,
      })
      .returning();
    return row;
  });
}

export interface HistoryEntry extends Revision {
  /** The editor's display name, or null when they deleted their account. */
  editorName: string | null;
}

/** An entity's edit history, newest first. */
export async function historyOf(db: Db, ref: SharedEntityRef): Promise<HistoryEntry[]> {
  const rows = await db
    .select({ revision: revisions, editorName: users.name })
    .from(revisions)
    .leftJoin(users, eq(users.id, revisions.editorId))
    .where(and(eq(revisions.entityType, ref.entityType), eq(revisions.entityId, ref.entityId)))
    .orderBy(desc(revisions.createdAt), desc(revisions.id));
  return rows.map((r) => ({ ...r.revision, editorName: r.editorName }));
}

/** How an editor is shown in history. */
export function editorLabel(entry: Pick<HistoryEntry, "editorId" | "editorName">): string {
  if (entry.editorId === null) return "Deleted user";
  return entry.editorName ?? "Unnamed singer";
}
