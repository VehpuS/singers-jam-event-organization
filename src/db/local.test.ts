import { describe, expect, it } from "vitest";
import { isLocalDatabase } from "./local";

describe("isLocalDatabase", () => {
  it("recognises a local or CI Postgres", () => {
    expect(isLocalDatabase("postgresql://postgres:pw@localhost:5432/jam")).toBe(true);
    expect(isLocalDatabase("postgresql://postgres:pw@127.0.0.1/jam")).toBe(true);
  });
  it("treats Neon as remote", () => {
    expect(isLocalDatabase("postgresql://u:p@ep-x-pooler.eu-central-1.aws.neon.tech/db")).toBe(
      false,
    );
    expect(isLocalDatabase("not a url")).toBe(false);
  });
});
