import { describe, expect, it } from "vitest";
import { signInErrorMessage } from "./sign-in-errors";

describe("signInErrorMessage", () => {
  it("is empty without an error", () => {
    expect(signInErrorMessage(undefined)).toBeNull();
  });
  it("explains a cancelled sign-in", () => {
    expect(signInErrorMessage("AccessDenied")).toMatch(/cancelled/);
  });
  it("has a generic reason for anything else", () => {
    expect(signInErrorMessage("OAuthCallbackError")).toMatch(/didn't work/);
  });
});
