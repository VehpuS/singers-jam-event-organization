import { execFileSync } from "node:child_process";
import pg from "pg";
import { TEST_SESSION_TOKEN, TEST_USER } from "./fixtures";

/** Migrates the local test database and (re)creates the signed-in test singer. */
export default async function globalSetup() {
  const url = process.env.DATABASE_URL_UNPOOLED;
  if (!url || !/localhost|127\.0\.0\.1/.test(url)) {
    throw new Error("End-to-end tests need DATABASE_URL_UNPOOLED pointing at a local Postgres.");
  }
  execFileSync("npx", ["tsx", "scripts/migrate.mts"], { stdio: "inherit" });
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("delete from users where id = $1", [TEST_USER.id]);
  await client.query("insert into users (id, name, email) values ($1, $2, $3)", [
    TEST_USER.id,
    TEST_USER.name,
    TEST_USER.email,
  ]);
  await client.query(
    "insert into sessions (session_token, user_id, expires) values ($1, $2, now() + interval '1 day')",
    [TEST_SESSION_TOKEN, TEST_USER.id],
  );
  await client.end();
}
