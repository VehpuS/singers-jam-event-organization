import { describe, expect, it } from "vitest";
import { availableActions, effectiveStatus, nextStatus, singerCan } from "./event-status";

const lock = new Date("2027-02-07T17:00:00Z");

describe("event status", () => {
  it("locks an open event once the lock deadline passes", () => {
    expect(effectiveStatus("open", lock, new Date("2027-02-07T16:59:00Z"))).toBe("open");
    expect(effectiveStatus("open", lock, new Date("2027-02-07T17:00:00Z"))).toBe("locked");
  });

  it("leaves drafts and later stages alone", () => {
    const late = new Date("2027-03-01T00:00:00Z");
    expect(effectiveStatus("draft", lock, late)).toBe("draft");
    expect(effectiveStatus("live", lock, late)).toBe("live");
  });

  it("follows draft → open → locked → live → done", () => {
    expect(nextStatus("publish", "draft")).toBe("open");
    expect(nextStatus("lock", "open")).toBe("locked");
    expect(nextStatus("start", "locked")).toBe("live");
    expect(nextStatus("end", "live")).toBe("done");
    expect(nextStatus("publish", "open")).toBeNull();
    expect(nextStatus("end", "locked")).toBeNull();
    expect(availableActions("open")).toEqual(["lock", "start"]);
  });

  it("closes suggestions once locked", () => {
    expect(singerCan("suggestSong", "open")).toBe(true);
    expect(singerCan("suggestSong", "locked")).toBe(false);
    expect(singerCan("setTimes", "locked")).toBe(true);
    expect(singerCan("rsvp", "done")).toBe(false);
  });
});
