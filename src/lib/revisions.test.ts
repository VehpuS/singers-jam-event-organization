import { eq, sql } from "drizzle-orm";
import { pgTable, text } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/types";
import { createTestDb, createUser } from "@/test/db";
import { PermissionError, type Actor } from "./permissions";
import { editShared, editorLabel, historyOf, revertShared } from "./revisions";
import { deleteAccount } from "./users";

// A stand-in for a wiki-style entity such as a song.
const songs = pgTable("test_songs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  composer: text("composer"),
});
const ref = { entityType: "song", entityId: "s1" };

describe("shared content history", () => {
  let db: Db;
  let noa: Actor;
  let dan: Actor;
  let admin: Actor;

  beforeEach(async () => {
    ({ db } = await createTestDb());
    noa = { userId: (await createUser(db, "Noa")).id, isAdmin: false };
    dan = { userId: (await createUser(db, "Dan")).id, isAdmin: false };
    admin = { userId: (await createUser(db, "Moshe")).id, isAdmin: true };
    await db.execute(
      sql`create table test_songs (id text primary key, title text not null, composer text)`,
    );
    await editShared(db, noa, ref, "create", async (tx) => {
      const [row] = await tx
        .insert(songs)
        .values({ id: "s1", title: "Confrontation", composer: "Wildhorn" })
        .returning();
      return row;
    });
  });

  const setComposer =
    (composer: string) => async (tx: Parameters<Parameters<Db["transaction"]>[0]>[0]) => {
      const [row] = await tx.update(songs).set({ composer }).where(eq(songs.id, "s1")).returning();
      return row;
    };

  it("records who edited and when, even on content they didn't create", async () => {
    await editShared(db, dan, ref, "update", setComposer("Frank Wildhorn"));
    const history = await historyOf(db, ref);
    expect(history.map((h) => [h.action, h.editorName])).toEqual([
      ["update", "Dan"],
      ["create", "Noa"],
    ]);
    expect(history[0].createdAt).toBeInstanceOf(Date);
    expect(history[0].snapshot).toMatchObject({ composer: "Frank Wildhorn" });
  });

  it("refuses edits when signed out", async () => {
    await expect(editShared(db, null, ref, "update", setComposer("x"))).rejects.toThrow(
      PermissionError,
    );
  });

  it("lets the admin revert to an earlier version and records the revert", async () => {
    const [created] = await historyOf(db, ref);
    await editShared(db, dan, ref, "update", setComposer("Vandal"));
    const restore = async (
      tx: Parameters<Parameters<Db["transaction"]>[0]>[0],
      snap: Record<string, unknown>,
    ) => {
      await tx
        .update(songs)
        .set({ title: snap.title as string, composer: snap.composer as string | null })
        .where(eq(songs.id, "s1"));
    };
    await revertShared(db, admin, created.id, restore);

    const [song] = await db.select().from(songs);
    expect(song.composer).toBe("Wildhorn");
    const [latest] = await historyOf(db, ref);
    expect(latest).toMatchObject({
      action: "revert",
      editorName: "Moshe",
      revertedFrom: created.id,
    });
  });

  it("refuses a revert from a singer who isn't the admin", async () => {
    const [created] = await historyOf(db, ref);
    await expect(revertShared(db, dan, created.id, async () => {})).rejects.toThrow(
      PermissionError,
    );
  });

  it("keeps edits after the editor deletes their account, shown as by a deleted user", async () => {
    await deleteAccount(db, noa.userId);
    const [entry] = await historyOf(db, ref);
    expect(entry.editorId).toBeNull();
    expect(editorLabel(entry)).toBe("Deleted user");
    expect(await db.select().from(songs)).toHaveLength(1);
  });
});
