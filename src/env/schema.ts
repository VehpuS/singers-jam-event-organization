/**
 * The environment variable schema: every variable the app reads, defined once.
 *
 * Naming rule (organizer, 2026-12-13): the service, then the thing, in
 * capitals with underscores, for example `DATABASE_URL` or `AUTH_GOOGLE_ID`.
 * `NEXT_PUBLIC_` goes in front only for values that are safe to show in a
 * browser, because Next.js copies those into the client bundle.
 *
 * Secrets are checked by name only. Nothing in this folder stores, returns or
 * prints a variable's value.
 */

export type EnvKind =
  /** Any non-empty text. */
  | { type: "string"; minLength?: number; pattern?: RegExp; patternHint?: string }
  /** A URL whose protocol is one of `protocols`. */
  | {
      type: "url";
      protocols: readonly string[];
      /** A sample value shown when the check fails, e.g. `https://<domain>/api/auth`. */
      example?: string;
    };

export interface EnvVarSpec {
  /** First segment of the name (after any `NEXT_PUBLIC_`), e.g. `AUTH`. */
  service: string;
  /** What the value is for, shown in error messages and docs. */
  description: string;
  kind: EnvKind;
  /** True when the value must never reach a browser or a log. */
  secret: boolean;
  /** True when the value may be bundled into client code. Requires `NEXT_PUBLIC_`. */
  browserSafe: boolean;
  /** False when the app works without it. Defaults to true. */
  required?: boolean;
  /** Optional variables that only work together: set all of a group or none. */
  group?: string;
}

/** Names fixed by the Neon and Auth.js integrations; they must keep these exact names. */
export const KEPT_NAMES = [
  "AUTH_SECRET",
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
] as const;

const postgres = { type: "url", protocols: ["postgres:", "postgresql:"] } as const;

export const ENV_SCHEMA = {
  AUTH_SECRET: {
    service: "AUTH",
    description: "Auth.js key for signing and encrypting session tokens (`npx auth secret`).",
    kind: { type: "string", minLength: 32 },
    secret: true,
    browserSafe: false,
  },
  AUTH_GOOGLE_ID: {
    service: "AUTH",
    description: "Google OAuth client id.",
    kind: {
      type: "string",
      pattern: /^[\w-]+\.apps\.googleusercontent\.com$/,
      patternHint: "a client id ending in .apps.googleusercontent.com",
    },
    secret: false,
    browserSafe: false,
  },
  AUTH_GOOGLE_SECRET: {
    service: "AUTH",
    description: "Google OAuth client secret.",
    kind: { type: "string", minLength: 10 },
    secret: true,
    browserSafe: false,
  },
  AUTH_REDIRECT_PROXY_URL: {
    service: "AUTH",
    description:
      "Optional. The production site's auth URL (https://<production domain>/api/auth). Lets preview deployments sign in with Google through production, since Google only accepts listed redirect URIs. Set it for Preview and Production.",
    kind: { type: "url", protocols: ["https:"], example: "https://<production domain>/api/auth" },
    secret: false,
    browserSafe: false,
    required: false,
  },
  DATABASE_URL: {
    service: "DATABASE",
    description: "Neon connection string through the pooler, used by the app.",
    kind: postgres,
    secret: true,
    browserSafe: false,
  },
  DATABASE_URL_UNPOOLED: {
    service: "DATABASE",
    description: "Neon direct connection string, used for migrations and backups.",
    kind: postgres,
    secret: true,
    browserSafe: false,
  },
  // Neon Object Storage (S3-compatible) for sheet music uploads. Neon issues
  // these standard AWS names (`neon env pull`); the app works without them and
  // then offers links only.
  AWS_ACCESS_KEY_ID: {
    service: "AWS",
    description: "Optional. Neon Object Storage access key id, for sheet music uploads.",
    kind: { type: "string", minLength: 8 },
    secret: true,
    browserSafe: false,
    required: false,
    group: "storage",
  },
  AWS_SECRET_ACCESS_KEY: {
    service: "AWS",
    description: "Optional. Neon Object Storage secret access key.",
    kind: { type: "string", minLength: 16 },
    secret: true,
    browserSafe: false,
    required: false,
    group: "storage",
  },
  AWS_ENDPOINT_URL_S3: {
    service: "AWS",
    description: "Optional. The branch's Neon Object Storage S3 endpoint.",
    kind: { type: "url", protocols: ["https:"] },
    secret: false,
    browserSafe: false,
    required: false,
    group: "storage",
  },
  AWS_REGION: {
    service: "AWS",
    description: "Optional. Neon Object Storage region, such as us-east-2.",
    kind: {
      type: "string",
      pattern: /^[a-z]{2}(-[a-z]+)+-\d$/,
      patternHint: "a region such as us-east-2",
    },
    secret: false,
    browserSafe: false,
    required: false,
    group: "storage",
  },
  AWS_S3_BUCKET: {
    service: "AWS",
    description: "Optional. Name of the Neon Object Storage bucket for sheet music.",
    kind: {
      type: "string",
      pattern: /^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/,
      patternHint: "a bucket name in lowercase letters, digits, dots and dashes",
    },
    secret: false,
    browserSafe: false,
    required: false,
    group: "storage",
  },
} as const satisfies Record<string, EnvVarSpec>;

export type EnvName = keyof typeof ENV_SCHEMA;

export const ENV_NAMES = Object.keys(ENV_SCHEMA) as EnvName[];

const PUBLIC_PREFIX = "NEXT_PUBLIC_";
const NAME_SHAPE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+$/;

/** Problems with a name and its spec against the naming rule; empty when it follows it. */
export function namingProblems(name: string, spec: EnvVarSpec): string[] {
  const problems: string[] = [];
  const isPublic = name.startsWith(PUBLIC_PREFIX);
  const bare = isPublic ? name.slice(PUBLIC_PREFIX.length) : name;

  if (!NAME_SHAPE.test(bare)) {
    problems.push(`${name}: use capitals, digits and underscores, as SERVICE_THING`);
  }
  if (!bare.startsWith(`${spec.service}_`)) {
    problems.push(`${name}: must start with its service, ${spec.service}_`);
  }
  if (isPublic && !spec.browserSafe) {
    problems.push(`${name}: NEXT_PUBLIC_ is only for browser-safe values`);
  }
  if (!isPublic && spec.browserSafe) {
    problems.push(`${name}: browser-safe values must start with NEXT_PUBLIC_`);
  }
  if (spec.secret && spec.browserSafe) {
    problems.push(`${name}: a secret cannot be browser-safe`);
  }
  return problems;
}
