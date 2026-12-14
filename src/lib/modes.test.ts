import { describe, expect, it } from "vitest";
import { availableModes, participantMode } from "./modes";

describe("modes", () => {
  it("shows the live participation view when the event is live", () => {
    expect(participantMode("live")).toBe("live");
    expect(participantMode("open")).toBe("participant");
    expect(participantMode("locked")).toBe("participant");
  });

  it("never offers admin or the shared screen to a singer", () => {
    for (const status of ["draft", "open", "locked", "live", "done"] as const) {
      const modes = availableModes(false, status);
      expect(modes).not.toContain("admin");
      expect(modes).not.toContain("facilitation");
    }
    expect(availableModes(false, "draft")).toEqual([]);
  });

  it("gives the admin the admin tools, and the shared screen once the playlist is locked", () => {
    expect(availableModes(true, "open")).toEqual(["admin", "participant"]);
    expect(availableModes(true, "live")).toEqual(["admin", "live", "facilitation"]);
  });
});
