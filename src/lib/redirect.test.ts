import { describe, expect, it } from "vitest";
import { safeReturnPath } from "./redirect";

describe("safeReturnPath", () => {
  it("keeps paths on this site", () => {
    expect(safeReturnPath("/profile")).toBe("/profile");
    expect(safeReturnPath("/events/1?tab=songs")).toBe("/events/1?tab=songs");
  });
  it("falls back to home for anything else", () => {
    for (const bad of [
      undefined,
      "",
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "profile",
    ]) {
      expect(safeReturnPath(bad)).toBe("/");
    }
    expect(safeReturnPath(["/a", "/b"])).toBe("/a");
  });
});
