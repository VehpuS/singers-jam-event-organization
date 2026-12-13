import { pgTable, text } from "drizzle-orm/pg-core";
import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { createTestDb, createUser } from "@/test/db";
import type { Db } from "@/db/types";
import {
  assertCanChangeOwned,
  canAdminister,
  canChangeOwned,
  canEditShared,
  canRevert,
  PermissionError,
  type Actor,
} from "./permissions";

const singer: Actor = { userId: "u-singer", isAdmin: false };
const owner: Actor = { userId: "u-owner", isAdmin: false };
const admin: Actor = { userId: "u-admin", isAdmin: true };

describe("permission rules", () => {
  it("lets any signed-in user edit shared content, and nobody signed out", () => {
    expect(canEditShared(singer)).toBe(true);
    expect(canEditShared(null)).toBe(false);
  });

  it("lets only owners and the admin change owned content", () => {
    expect(canChangeOwned(owner, ["u-owner"])).toBe(true);
    expect(canChangeOwned(owner, ["u-other", "u-owner"])).toBe(true); // group application
    expect(canChangeOwned(admin, ["u-owner"])).toBe(true);
    expect(canChangeOwned(singer, ["u-owner"])).toBe(false);
    expect(canChangeOwned(null, ["u-owner"])).toBe(false);
  });

  it("lets only the admin revert and administer", () => {
    expect(canRevert(admin)).toBe(true);
    expect(canRevert(singer)).toBe(false);
    expect(canAdminister(admin)).toBe(true);
    expect(canAdminister(singer)).toBe(false);
    expect(canAdminister(null)).toBe(false);
  });
});

// A stand-in for owned content such as a performance application, to check the
// server-side pattern: load owners, assert, then write.
const applications = pgTable("test_applications", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  title: text("title").notNull(),
});

async function renameApplication(db: Db, actor: Actor | null, id: string, title: string) {
  const [app] = await db.select().from(applications).where(eq(applications.id, id));
  assertCanChangeOwned(actor, [app.ownerId]);
  await db.update(applications).set({ title }).where(eq(applications.id, id));
}

async function withdrawApplication(db: Db, actor: Actor | null, id: string) {
  const [app] = await db.select().from(applications).where(eq(applications.id, id));
  assertCanChangeOwned(actor, [app.ownerId]);
  await db.delete(applications).where(eq(applications.id, id));
}

describe("owned content on the server", () => {
  let db: Db;
  let ownerActor: Actor;

  beforeEach(async () => {
    ({ db } = await createTestDb());
    const user = await createUser(db, "Owner");
    ownerActor = { userId: user.id, isAdmin: false };
    await db.execute(
      sql`create table test_applications (id text primary key, owner_id text not null, title text not null)`,
    );
    await db.insert(applications).values({ id: "a1", ownerId: user.id, title: "Duet" });
  });

  it("rejects a crafted change from someone who is neither owner nor admin, and changes nothing", async () => {
    await expect(renameApplication(db, singer, "a1", "Hijacked")).rejects.toThrow(PermissionError);
    await expect(withdrawApplication(db, singer, "a1")).rejects.toThrow(PermissionError);
    await expect(renameApplication(db, null, "a1", "Hijacked")).rejects.toThrow(PermissionError);
    const [app] = await db.select().from(applications);
    expect(app.title).toBe("Duet");
  });

  it("lets the owner withdraw", async () => {
    await withdrawApplication(db, ownerActor, "a1");
    expect(await db.select().from(applications)).toEqual([]);
  });

  it("lets the admin change it", async () => {
    await renameApplication(db, admin, "a1", "Trio");
    const [app] = await db.select().from(applications);
    expect(app.title).toBe("Trio");
  });
});
