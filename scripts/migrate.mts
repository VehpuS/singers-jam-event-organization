/** Applies pending migrations in ./drizzle using the direct (unpooled) connection. */
import nextEnv from "@next/env";
import { Pool as NeonPool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { migrate as migrateNeon } from "drizzle-orm/neon-serverless/migrator";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import { isLocalDatabase } from "../src/db/local";

nextEnv.loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL_UNPOOLED;
if (!url) {
  console.error("DATABASE_URL_UNPOOLED is missing; cannot run migrations.");
  process.exit(1);
}

const migrationsFolder = "./drizzle";
if (isLocalDatabase(url)) {
  const pool = new pg.Pool({ connectionString: url });
  await migratePg(drizzlePg({ client: pool }), { migrationsFolder });
  await pool.end();
} else {
  const pool = new NeonPool({ connectionString: url });
  await migrateNeon(drizzleNeon({ client: pool }), { migrationsFolder });
  await pool.end();
}
console.log("Migrations applied.");
