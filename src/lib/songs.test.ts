import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/types";
import { createTestDb, createUser } from "@/test/db";
import {
  changeStatus,
  createEvent,
  EVENT_DEFAULTS,
  joinByInvite,
  parseEventValues,
  type EventValues,
} from "./events";
import {
  byCoverage,
  claimPart,
  getPool,
  needsLabel,
  reviewSong,
  suggestSong,
  withdrawClaim,
} from "./event-songs";
import { PermissionError } from "./permissions";
import {
  checkUpload,
  completeness,
  completenessSummary,
  parseSongValues,
  type SongValues,
} from "./song-fields";
import {
  addMaterial,
  createSong,
  getSong,
  libraryActor,
  removeMaterial,
  revertSong,
  searchSongs,
  songCompleteness,
  songHistory,
  updateSong,
} from "./songs";

const song = (overrides: Partial<SongValues> = {}): SongValues => {
  const parsed = parseSongValues({
    title: "A Heart Full of Love",
    artist: "Les Misérables",
    minutes: "3",
    tags: "Duet, trio, duet",
    parts: JSON.stringify([
      { name: "Marius", kind: "role" },
      { name: "Cosette", kind: "role" },
      { name: "Éponine", kind: "role" },
    ]),
  });
  if ("errors" in parsed) throw new Error("bad fixture");
  return { ...parsed.values, ...overrides };
};

describe("song form", () => {
  it("reads parts, minutes and tags", () => {
    const v = song();
    expect(v).toMatchObject({ durationSeconds: 180, tags: ["duet", "trio"] });
    expect(v.parts.map((p) => [p.name, p.kind, p.required])).toEqual([
      ["Marius", "role", true],
      ["Cosette", "role", true],
      ["Éponine", "role", true],
    ]);
  });

  it("names each problem", () => {
    expect(parseSongValues({ title: " ", minutes: "abc", parts: "{" })).toEqual({
      errors: {
        title: "Give the song a title.",
        minutes: "Enter minutes, like 3.5.",
        parts: "The parts list didn't arrive. Try again.",
      },
    });
  });
});

describe("uploads", () => {
  it("allows PDF, MusicXML and MIDI up to 10 MB", () => {
    expect(checkUpload("score.PDF", 1000)).toMatchObject({ ok: true, kind: "sheet" });
    expect(checkUpload("score.mxl", 1000)).toMatchObject({ ok: true, kind: "musicxml" });
    expect(checkUpload("parts.mid", 1000)).toMatchObject({ ok: true, kind: "midi" });
    expect(checkUpload("score.pdf", 11 * 1024 * 1024)).toEqual({
      ok: false,
      error: "Files can be up to 10 MB.",
    });
  });

  it("refuses audio with a message to add it as a link", () => {
    expect(checkUpload("alto.mp3", 1000)).toMatchObject({
      ok: false,
      error: expect.stringContaining("Add them as a link"),
    });
    expect(checkUpload("notes.docx", 1000)).toMatchObject({ ok: false });
  });
});

describe("materials completeness", () => {
  const parts = [
    { id: "a", required: true },
    { id: "b", required: true },
    { id: "c", required: false },
  ];

  it("is half complete with lyrics and a recording only, and lists what's missing", () => {
    const c = completeness({
      lyrics: "Words",
      parts,
      materials: [{ kind: "recording", partId: null }],
    });
    expect(c).toEqual({ score: 0.5, ready: 2, missing: ["sheet music", "rehearsal tracks"] });
    expect(completenessSummary(c)).toBe("No sheet music, no rehearsal tracks");
  });

  it("needs a track for every required part, but not optional ones", () => {
    const base = { lyrics: "", parts };
    const one = completeness({ ...base, materials: [{ kind: "track", partId: "a" }] });
    expect(one.missing).toContain("tracks for 1 part");
    const all = completeness({
      lyrics: "",
      parts,
      materials: [
        { kind: "lyrics", partId: null },
        { kind: "video", partId: null },
        { kind: "musicxml", partId: null },
        { kind: "track", partId: "a" },
        { kind: "track", partId: "b" },
      ],
    });
    expect(all.score).toBe(1);
    expect(completenessSummary(all)).toBe("Complete");
  });
});

describe("song library", () => {
  let db: Db;
  let dana: string;
  let noa: string;

  beforeEach(async () => {
    ({ db } = await createTestDb());
    dana = (await createUser(db, "Dana")).id;
    noa = (await createUser(db, "Noa")).id;
  });

  it("lets any signed-in singer add and edit songs, keeping history", async () => {
    const { song: s, parts } = await createSong(db, { userId: noa, isAdmin: false }, song());
    const keep = parts.map((p) => ({ ...p, id: p.id }));
    await updateSong(db, { userId: dana, isAdmin: false }, s.id, {
      ...song(),
      parts: [
        ...keep.slice(0, 2),
        { name: "Ensemble", kind: "voice", rangeNote: "", required: false },
      ],
    });
    const detail = await getSong(db, s.id);
    expect(detail!.parts.map((p) => p.name)).toEqual(["Marius", "Cosette", "Ensemble"]);
    // Kept parts keep their ids, so claims and tracks stay attached.
    expect(detail!.parts[0].id).toBe(parts[0].id);
    const history = await songHistory(db, s.id);
    expect(history.map((h) => [h.action, h.editorName])).toEqual([
      ["update", "Dana"],
      ["create", "Noa"],
    ]);
  });

  it("refuses anonymous edits, and lets only an organizer revert", async () => {
    await expect(createSong(db, null, song())).rejects.toThrow(PermissionError);
    const { song: s } = await createSong(db, { userId: noa, isAdmin: false }, song());
    await updateSong(
      db,
      { userId: noa, isAdmin: false },
      s.id,
      song({ title: "Wrong title", parts: [] }),
    );
    const [, created] = await songHistory(db, s.id);
    await expect(revertSong(db, await libraryActor(db, noa), created.id)).rejects.toThrow(
      PermissionError,
    );
    await createEvent(
      db,
      dana,
      (
        parseEventValues({
          ...EVENT_DEFAULTS,
          title: "Jam",
          date: "2027-02-14",
          timeZone: "UTC",
        }) as { values: EventValues }
      ).values,
    );
    await revertSong(db, await libraryActor(db, dana), created.id);
    const back = await getSong(db, s.id);
    expect(back!.song.title).toBe("A Heart Full of Love");
    expect(back!.parts).toHaveLength(3);
  });

  it("finds songs by title or show", async () => {
    await createSong(
      db,
      { userId: noa, isAdmin: false },
      song({ title: "Confrontation", artist: "Jekyll & Hyde" }),
    );
    await createSong(
      db,
      { userId: noa, isAdmin: false },
      song({ title: "The Confrontation", artist: "Les Misérables" }),
    );
    expect((await searchSongs(db, "confront")).map((m) => m.song.title)).toEqual([
      "Confrontation",
      "The Confrontation",
    ]);
    expect((await searchSongs(db, "jekyll"))[0].partCount).toBe(3);
    expect(await searchSongs(db, "c")).toEqual([]);
  });

  it("attaches materials to parts, counts them, and lets only the adder remove one", async () => {
    const actor = { userId: noa, isAdmin: false };
    const { song: s, parts } = await createSong(db, actor, song());
    const id = await addMaterial(db, actor, {
      songId: s.id,
      partId: parts[0].id,
      kind: "track",
      url: "https://example.com/marius.mp3",
    });
    await addMaterial(db, actor, {
      songId: s.id,
      partId: null,
      kind: "recording",
      url: "https://example.com/rec",
    });
    const detail = (await getSong(db, s.id))!;
    expect(detail.materials[0]).toMatchObject({ partId: parts[0].id, addedByName: "Noa" });
    expect(songCompleteness(detail).ready).toBe(1);
    await expect(removeMaterial(db, { userId: dana, isAdmin: false }, id)).rejects.toThrow(
      PermissionError,
    );
    await removeMaterial(db, actor, id);
    expect((await getSong(db, s.id))!.materials).toHaveLength(1);
  });
});

describe("suggestions and claims", () => {
  let db: Db;
  let dana: string;
  let noa: string;
  let avi: string;
  let eventId: string;
  let songId: string;
  let partIds: string[];
  const open = new Date("2027-01-01T12:00:00Z");
  const afterLock = new Date("2027-02-10T12:00:00Z");

  beforeEach(async () => {
    ({ db } = await createTestDb());
    dana = (await createUser(db, "Dana")).id;
    noa = (await createUser(db, "Noa")).id;
    avi = (await createUser(db, "Avi")).id;
    const values = (
      parseEventValues({
        ...EVENT_DEFAULTS,
        title: "Characters in Conflict",
        date: "2027-02-14",
        timeZone: "UTC",
        venue: "Hall",
        themeTitle: "Conflict",
      }) as { values: EventValues }
    ).values;
    const event = await createEvent(db, dana, values);
    eventId = event.id;
    await changeStatus(db, dana, eventId, "publish", open);
    await joinByInvite(db, noa, event.inviteToken);
    await joinByInvite(db, avi, event.inviteToken);
    const created = await createSong(db, { userId: noa, isAdmin: false }, song());
    songId = created.song.id;
    partIds = created.parts.map((p) => p.id);
  });

  it("accepts the admin's songs at once and holds singers' for review", async () => {
    expect((await suggestSong(db, noa, eventId, songId, open)).status).toBe("suggested");
    const other = await createSong(
      db,
      { userId: dana, isAdmin: false },
      song({ title: "One Day More" }),
    );
    expect((await suggestSong(db, dana, eventId, other.song.id, open)).status).toBe("accepted");
    await expect(suggestSong(db, avi, eventId, songId, open)).rejects.toThrow(
      "already in this event",
    );
  });

  it("refuses suggestions after the lock", async () => {
    await expect(suggestSong(db, noa, eventId, songId, afterLock)).rejects.toThrow(
      "Suggestions are closed",
    );
  });

  it("requires feedback to reject, and shows it with the suggestion", async () => {
    await suggestSong(db, noa, eventId, songId, open);
    await expect(reviewSong(db, dana, eventId, songId, "reject", "  ", open)).rejects.toThrow(
      "Say why",
    );
    await expect(reviewSong(db, noa, eventId, songId, "accept", "", open)).rejects.toThrow(
      PermissionError,
    );
    await reviewSong(
      db,
      dana,
      eventId,
      songId,
      "reject",
      "Not operatic enough for this theme",
      open,
    );
    const [row] = await getPool(db, eventId);
    expect(row).toMatchObject({
      status: "rejected",
      feedback: "Not operatic enough for this theme",
      suggesterName: "Noa",
    });
  });

  it("allows claims only on accepted songs, shares parts, and shows coverage", async () => {
    await suggestSong(db, noa, eventId, songId, open);
    await expect(claimPart(db, noa, eventId, partIds[2], "want", open)).rejects.toThrow(
      "once the organizer accepts",
    );
    // The suggester's own part, picked with the suggestion, is the exception.
    await claimPart(db, noa, eventId, partIds[1], "want", open, true);
    await reviewSong(db, dana, eventId, songId, "accept", "", open);
    await claimPart(db, avi, eventId, partIds[1], "willing", open);
    await claimPart(db, avi, eventId, partIds[0], "want", open);
    const [row] = await getPool(db, eventId);
    expect(row.parts[1].claims.map((c) => [c.name, c.level])).toEqual([
      ["Noa", "want"],
      ["Avi", "willing"],
    ]);
    expect(row).toMatchObject({ covered: 2, required: 3, openParts: ["Éponine"] });
    expect(needsLabel(row)).toBe("Needs Éponine");

    await withdrawClaim(db, avi, eventId, partIds[0], open);
    expect((await getPool(db, eventId))[0].openParts).toEqual(["Marius", "Éponine"]);
    await expect(withdrawClaim(db, noa, eventId, partIds[1], afterLock)).rejects.toThrow("locked");
  });

  it("sorts the most covered songs first", async () => {
    const a = await getPool(db, eventId);
    expect(a).toEqual([]);
    const fake = (covered: number, required: number, title: string) =>
      ({ covered, required, song: { title } }) as Parameters<typeof byCoverage>[0];
    expect(
      [fake(0, 2, "B"), fake(2, 2, "C"), fake(1, 2, "A")].sort(byCoverage).map((s) => s.song.title),
    ).toEqual(["C", "A", "B"]);
  });
});
