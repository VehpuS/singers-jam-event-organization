# Tasks

## 1. Data

- [x] 1.1 Event table with theme, times, segment durations, deadline offsets and status
  - `events` in `src/db/schema.ts` (migration `0001_events`). Date and times are wall-clock values plus the event's IANA time zone (the organizer's device zone at creation). Segments: setup 15, warmups 45, performances 30, break 15, jam 90 (as in the mock). Deadlines: days before the start, at the start's time of day.
- [x] 1.2 Attendee table with RSVP, arrival/leave times and notification opt-ins
  - `attendees` (event, user) with `rsvp`, `arrive_at`/`leave_at` (null = whole evening) and an empty `notify_opt_ins` for add-notifications. The creator is added as an attendee who is coming.

## 2. Admin

- [x] 2.1 Create/edit event form with default durations and deadlines
  - `/events/new` and `/events/[id]/admin` share `EventForm`: live total against the event window (warns when over) and live deadline dates. Server-side checks in `parseEventValues`; a failed save keeps what was typed. Default times fit the default parts, and info buttons explain the theme, time plan and deadlines.
- [x] 2.2 Publish, lock-now, start-show and end-show actions with status rules
  - `src/lib/event-status.ts`: transitions, the lazily applied lock deadline, and which singer actions each status allows. Publishing needs a theme and a venue (the reason shows inline).
- [x] 2.3 Attendee list with RSVP counts and availability windows
  - `/events/[id]/admin/attendees` uses `StackTable` (cards on phones), with exact times and emails for the admin, and Remove for a leaked link.
- [x] 2.4 Generate and regenerate invite link
  - 12 random bytes, base64url, at `/i/<token>`; Copy and Regenerate (with a confirm) on the setup page.

## 3. Participant

- [x] 3.1 Join-by-link flow (sign in, then join)
  - `/i/[token]` sends signed-out visitors through sign-in and back, then joins and opens the event. An old link shows "This invite link no longer works"; a draft shows "This jam isn't open yet". Anyone who isn't an attendee gets a 404 on the event pages.
- [x] 3.2 RSVP and availability form
  - Yes/Maybe/No on the event home (works without JavaScript); `/events/[id]/times` with "I'm there the whole evening" and two time fields, checked against the event window. Others see only `availabilityLabel()`.
- [x] 3.3 Event home page showing theme, date, deadlines and what is open now
  - `/events/[id]`. Rows for suggestions and performance applications show their deadlines; they become links when those features land.

## 4. Checks

- [x] 4.1 Tests for deadline computation, date moves and status-gated actions
  - `src/lib/event-time.test.ts` (time zones, daylight saving, the 2027-02-14 → 2027-02-07 example), `event-status.test.ts`, `events.test.ts` (PGlite: joining, old links, admin-only actions, lock deadline, date moves, RSVP counts, account deletion). `e2e/events.spec.ts` runs the whole flow in a browser, and the accessibility scan covers every new page.

## Follow-ups

- [ ] Event-scoped tab bar from the mocks (Event, Songs, My prep, Inbox): add it when the Songs tab exists (add-song-suggestions-and-part-claims).
- [ ] "Next up for you" rows on the event home (claim a part, suggest a song) become links when those features land.
- [ ] If the admin deletes their account, their events (and everyone's RSVPs in them) are deleted too. Fine for one organizer; revisit with co-organizers.
