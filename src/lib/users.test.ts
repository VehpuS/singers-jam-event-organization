import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { accounts, sessions, users } from "@/db/schema";
import { createTestDb, createUser } from "@/test/db";
import { cleanDisplayName, deleteAccount, publicProfile, updateDisplayName } from "./users";

describe("display name", () => {
  it("trims and collapses spaces", () => {
    expect(cleanDisplayName("  Noa   L. ")).toEqual({ name: "Noa L." });
  });
  it("rejects empty and overlong names", () => {
    expect(cleanDisplayName("   ")).toHaveProperty("error");
    expect(cleanDisplayName("x".repeat(61))).toHaveProperty("error");
  });
  it("saves the new name", async () => {
    const { db } = await createTestDb();
    const user = await createUser(db, "Noa");
    await updateDisplayName(db, user.id, "Noa L.");
    const [row] = await db.select().from(users).where(eq(users.id, user.id));
    expect(row.name).toBe("Noa L.");
  });
});

describe("email visibility", () => {
  const user = { id: "u1", name: "Noa", image: null, email: "noa@example.com" };
  it("hides email from other singers", () => {
    expect(publicProfile(user, false)).not.toHaveProperty("email");
  });
  it("shows email to the event admin", () => {
    expect(publicProfile(user, true)).toHaveProperty("email", "noa@example.com");
  });
});

describe("account deletion", () => {
  it("removes the profile, Google link and sessions", async () => {
    const { db } = await createTestDb();
    const user = await createUser(db, "Noa");
    await db.insert(accounts).values({
      userId: user.id,
      type: "oidc",
      provider: "google",
      providerAccountId: "google-123",
    });
    await db
      .insert(sessions)
      .values({ sessionToken: "t", userId: user.id, expires: new Date(Date.now() + 1e6) });
    await deleteAccount(db, user.id);
    expect(await db.select().from(users)).toEqual([]);
    expect(await db.select().from(accounts)).toEqual([]);
    expect(await db.select().from(sessions)).toEqual([]);
  });
});
