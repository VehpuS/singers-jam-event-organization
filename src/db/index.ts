import "server-only";
import { Pool as NeonPool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool as PgPool } from "pg";
import { serverEnv } from "@/env/server";
import { isLocalDatabase } from "./local";
import * as schema from "./schema";
import type { Db } from "./types";

let cached: Db | undefined;

/**
 * The app's database, created on first use so builds don't need a connection.
 * Neon is reached with its serverless driver; a local Postgres (development,
 * CI end-to-end tests) with node-postgres, because the Neon driver speaks
 * WebSockets that plain Postgres doesn't.
 */
export function getDb(): Db {
  if (!cached) {
    const url = serverEnv("DATABASE_URL");
    cached = (isLocalDatabase(url)
      ? drizzlePg({ client: new PgPool({ connectionString: url }), schema })
      : drizzleNeon({ client: new NeonPool({ connectionString: url }), schema })) as unknown as Db;
  }
  return cached;
}
