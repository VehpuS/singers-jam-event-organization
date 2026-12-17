import { execFileSync } from "node:child_process";
import pg from "pg";
import {
  GUEST_SESSION_TOKEN,
  GUEST_USER,
  TEST_EVENT,
  TEST_SESSION_TOKEN,
  TEST_SONGS,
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
  const { accepted, waiting, rejected } = TEST_SONGS;
  await client.query("delete from songs where id = any($1)", [
    [accepted.id, waiting.id, rejected.id],
  ]);
  await client.query(
    `insert into songs (id, title, artist, duration_seconds, lyrics) values
       ($1, $4, 'Les Misérables', 180, 'Sample lyrics'),
       ($2, $5, 'Jekyll & Hyde', 210, ''),
       ($3, $6, 'Wicked', 360, '')`,
    [accepted.id, waiting.id, rejected.id, accepted.title, waiting.title, rejected.title],
  );
  const { rows: parts } = await client.query<{ id: string }>(
    `insert into parts (song_id, name, kind, position) values
       ($1, 'Marius', 'role', 0), ($1, 'Cosette', 'role', 1), ($1, 'Éponine', 'role', 2),
       ($2, 'Jekyll', 'role', 0), ($2, 'Hyde', 'role', 1)
     returning id`,
    [accepted.id, waiting.id],
  );
  await client.query(
    `insert into materials (song_id, kind, url, added_by) values ($1, 'recording', 'https://example.com/recording', $2)`,
    [accepted.id, TEST_USER.id],
  );
  await client.query(
    `insert into event_songs (event_id, song_id, status, suggested_by, feedback) values
       ($1, $2, 'accepted', $5, ''),
       ($1, $3, 'suggested', $6, ''),
       ($1, $4, 'rejected', $6, 'Great song, but it''s a solo. Can you find one with two sides?')`,
    [TEST_EVENT.id, accepted.id, waiting.id, rejected.id, TEST_USER.id, GUEST_USER.id],
  );
  await client.query(
    `insert into part_claims (event_id, part_id, user_id, level) values ($1, $2, $3, 'want')`,
    [TEST_EVENT.id, parts[0].id, GUEST_USER.id],
  );
  await client.end();
}
