import "server-only";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { serverEnv } from "@/env/server";
import * as schema from "./schema";
import type { Db } from "./types";

let cached: Db | undefined;

/** The app's database, created on first use so builds don't need a connection. */
export function getDb(): Db {
  cached ??= drizzle({
    client: new Pool({ connectionString: serverEnv("DATABASE_URL") }),
    schema,
  }) as unknown as Db;
  return cached;
}
