import { execFileSync } from "node:child_process";
import pg from "pg";
import {
  GUEST_SESSION_TOKEN,
  GUEST_USER,
  TEST_EVENT,
  TEST_SESSION_TOKEN,
  TEST_USER,
} from "./fixtures";

/** Migrates the local test database and (re)creates the test singers and event. */
export default async function globalSetup() {
  const url = process.env.DATABASE_URL_UNPOOLED;
  if (!url || !/localhost|127\.0\.0\.1/.test(url)) {
    throw new Error("End-to-end tests need DATABASE_URL_UNPOOLED pointing at a local Postgres.");
  }
  execFileSync("npx", ["tsx", "scripts/migrate.mts"], { stdio: "inherit" });
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  for (const [user, token] of [
    [TEST_USER, TEST_SESSION_TOKEN],
    [GUEST_USER, GUEST_SESSION_TOKEN],
  ] as const) {
    // Deleting the user also deletes their events, attendance and sessions.
    await client.query("delete from users where id = $1", [user.id]);
    await client.query("insert into users (id, name, email) values ($1, $2, $3)", [
      user.id,
      user.name,
      user.email,
    ]);
    await client.query(
      "insert into sessions (session_token, user_id, expires) values ($1, $2, now() + interval '1 day')",
      [token, user.id],
    );
  }
  await client.query(
    `insert into events (id, admin_id, title, date, start_time, end_time, time_zone, venue,
       theme_title, theme_description, status, invite_token)
     values ($1, $2, 'Characters in Conflict', to_char(now() + interval '60 days', 'YYYY-MM-DD'),
       '19:00', '22:00', 'Europe/London', 'Dana''s place', 'Characters in conflict',
       'Duets where characters want opposite things.', 'open', $3)`,
    [TEST_EVENT.id, TEST_USER.id, TEST_EVENT.inviteToken],
  );
  await client.query(
    `insert into attendees (event_id, user_id, rsvp) values ($1, $2, 'yes'), ($1, $3, 'maybe')`,
    [TEST_EVENT.id, TEST_USER.id, GUEST_USER.id],
  );
  await client.end();
}
