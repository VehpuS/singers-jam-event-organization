import { describe, expect, it } from "vitest";
import { isTabActive } from "@/components/tab-nav";

describe("isTabActive", () => {
  it("matches home only on /", () => {
    expect(isTabActive("/", "/")).toBe(true);
    expect(isTabActive("/profile", "/")).toBe(false);
  });
  it("matches a tab and its sub-pages", () => {
    expect(isTabActive("/profile/delete", "/profile")).toBe(true);
    expect(isTabActive("/profiles", "/profile")).toBe(false);
  });
});
