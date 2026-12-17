import { describe, expect, it } from "vitest";
import { checkEnv } from "./check";
import { ENV_NAMES, ENV_SCHEMA, KEPT_NAMES, namingProblems, type EnvVarSpec } from "./schema";

// Made-up values with the right shape. Not real credentials.
const VALID = {
  AUTH_SECRET: "x".repeat(44),
  AUTH_GOOGLE_ID: "1234-abc.apps.googleusercontent.com",
  AUTH_GOOGLE_SECRET: "test-google-secret",
  DATABASE_URL: "postgresql://u:p@ep-test-pooler.neon.tech/db?sslmode=require",
  DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-test.neon.tech/db?sslmode=require",
};

const spec = (overrides: Partial<EnvVarSpec>): EnvVarSpec => ({
  service: "APP",
  description: "test",
  kind: { type: "string" },
  secret: false,
  browserSafe: false,
  ...overrides,
});

describe("environment schema", () => {
  it("keeps the integration names", () => {
    for (const name of KEPT_NAMES) expect(ENV_NAMES).toContain(name);
  });

  it("follows the naming rule for every variable", () => {
    for (const [name, s] of Object.entries(ENV_SCHEMA)) {
      expect(namingProblems(name, s), name).toEqual([]);
    }
  });

  it("never marks a secret as browser-safe", () => {
    for (const [name, s] of Object.entries(ENV_SCHEMA)) {
      if (s.secret) expect(s.browserSafe, name).toBe(false);
    }
  });
});

describe("naming rule", () => {
  it("accepts SERVICE_THING names", () => {
    expect(namingProblems("STORAGE_BUCKET_NAME", spec({ service: "STORAGE" }))).toEqual([]);
    expect(
      namingProblems("NEXT_PUBLIC_PUSH_VAPID_KEY", spec({ service: "PUSH", browserSafe: true })),
    ).toEqual([]);
  });

  it("rejects lower case, a missing service and a single word", () => {
    expect(namingProblems("app_url", spec({}))).not.toEqual([]);
    expect(namingProblems("URL_APP", spec({}))).not.toEqual([]);
    expect(namingProblems("APP", spec({}))).not.toEqual([]);
  });

  it("allows NEXT_PUBLIC_ only for browser-safe values", () => {
    expect(namingProblems("NEXT_PUBLIC_APP_KEY", spec({}))).not.toEqual([]);
    expect(namingProblems("APP_KEY", spec({ browserSafe: true }))).not.toEqual([]);
    expect(
      namingProblems("NEXT_PUBLIC_APP_KEY", spec({ browserSafe: true, secret: true })),
    ).not.toEqual([]);
  });
});

describe("checkEnv", () => {
  it("passes when every variable exists with the right type", () => {
    expect(checkEnv(VALID)).toEqual([]);
  });

  it("reports each missing variable by name", () => {
    expect(checkEnv({}).map((p) => p.name)).toEqual(
      ENV_NAMES.filter((n) => !("required" in ENV_SCHEMA[n] && ENV_SCHEMA[n].required === false)),
    );
    expect(checkEnv({ ...VALID, AUTH_SECRET: "  " })).toEqual([
      { name: "AUTH_SECRET", problem: "is missing" },
    ]);
  });

  it("reports values of the wrong type", () => {
    const problems = checkEnv({
      ...VALID,
      AUTH_SECRET: "short",
      AUTH_GOOGLE_ID: "not-a-client-id",
      DATABASE_URL: "https://example.com",
      DATABASE_URL_UNPOOLED: "not a url",
    });
    expect(problems.map((p) => p.name)).toEqual([
      "AUTH_SECRET",
      "AUTH_GOOGLE_ID",
      "DATABASE_URL",
      "DATABASE_URL_UNPOOLED",
    ]);
  });

  it("reports stray whitespace from copy and paste", () => {
    expect(checkEnv({ ...VALID, AUTH_GOOGLE_SECRET: "test-google-secret\n" })[0].name).toBe(
      "AUTH_GOOGLE_SECRET",
    );
  });

  it("never includes a value in its result", () => {
    const bad = { ...VALID, AUTH_SECRET: "secret-value-1", DATABASE_URL: "secret-value-2" };
    const output = JSON.stringify(checkEnv(bad));
    expect(output).not.toContain("secret-value");
  });
});

// Runs against the real environment on Vercel builds, or locally with
// ENV_CHECK=1 after `vercel env pull .env.local`. Prints names only.
describe.runIf(process.env.VERCEL || process.env.ENV_CHECK)("this environment", () => {
  it("has every variable with the right type", () => {
    expect(checkEnv(process.env)).toEqual([]);
  });
});

describe("optional variables", () => {
  const STORAGE = {
    AWS_ACCESS_KEY_ID: "neon-access-key",
    AWS_SECRET_ACCESS_KEY: "neon-secret-access-key-value",
    AWS_ENDPOINT_URL_S3: "https://storage.example.neon.tech",
    AWS_REGION: "us-east-2",
    AWS_S3_BUCKET: "sheet-music",
  };

  it("accepts storage set in full or not at all, and names what a partial set lacks", () => {
    expect(checkEnv(VALID)).toEqual([]);
    expect(checkEnv({ ...VALID, ...STORAGE })).toEqual([]);
    const partial: Partial<typeof STORAGE> = { ...STORAGE };
    delete partial.AWS_S3_BUCKET;
    expect(checkEnv({ ...VALID, ...partial }).map((p) => p.name)).toEqual(["AWS_S3_BUCKET"]);
  });

  it("allows AUTH_REDIRECT_PROXY_URL to be absent, but checks it when set", () => {
    expect(checkEnv(VALID)).toEqual([]);
    expect(
      checkEnv({ ...VALID, AUTH_REDIRECT_PROXY_URL: "http://insecure.example/api/auth" }),
    ).toEqual([
      {
        name: "AUTH_REDIRECT_PROXY_URL",
        problem:
          "must be a URL starting with https:// (for example https://<production domain>/api/auth)",
      },
    ]);
    expect(checkEnv({ ...VALID, AUTH_REDIRECT_PROXY_URL: "jam.example/api/auth" })).toEqual([
      {
        name: "AUTH_REDIRECT_PROXY_URL",
        problem: "is not a valid URL (for example https://<production domain>/api/auth)",
      },
    ]);
    expect(checkEnv({ ...VALID, AUTH_REDIRECT_PROXY_URL: "https://jam.example/api/auth" })).toEqual(
      [],
    );
  });
});
