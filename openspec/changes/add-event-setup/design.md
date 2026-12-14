# Design

## Context

One organizer creates one event. Singers arrive through a shared link (likely posted in WhatsApp). The lifecycle status drives which actions are open to singers.

## Goals / Non-Goals

**Goals:**
- Sensible defaults so the organizer can create an event in a minute.
- All durations and deadlines editable per event.

**Non-Goals:**
- Recurring events or templates (Phase 2: clone an event).

## Decisions

- **Lifecycle** (five phases, four gates):

  | Phase | Entered when | Singers can |
  | --- | --- | --- |
  | Draft | Admin creates the event | Nothing (event hidden) |
  | Open for suggestions | Admin publishes | RSVP, suggest songs, claim parts, sign up to lead, apply to perform |
  | Locked | Lock deadline passes or admin locks early | See the locked playlist and prep; update availability |
  | Live | Admin starts the show | Live participation |
  | Done | Admin ends the show | View only |

- **Deadlines** are stored as offsets from the event start, so moving the date moves them. Defaults: suggestions close and playlist locks 7 days before; performance applications close at the same time; requests asking a surprise act to reveal itself sent no later than 2 days before.
- **Status changes at deadlines** happen lazily (computed on read from the deadline) plus an explicit admin "lock now", so no cron job is needed on the free tier.
- **Invite link** is an unguessable token; anyone signed in who opens it becomes an attendee. The admin can revoke and regenerate it.
- **Availability window** (arrival, leave) is optional and only visible to the admin; other singers see "whole jam" or "leaves early".

Implementation notes (2026-12-14):

- **Time zone:** an event stores its date and times as wall-clock values plus an IANA time zone (taken from the organizer's device when the event is created), so "19:00" means 19:00 at the venue whatever the singer's phone says. Deadline instants are computed from those values, daylight saving included.
- **Status on read:** `status` holds what the admin set; an `open` event reads as `locked` once its lock deadline passes. Lock now, start and end write the status directly.
- **Access:** event pages answer 404 to anyone who is neither the admin nor an attendee, so the existence of an event isn't revealed.
- **Times equal to the start or end** are stored as "no time", so "whole evening" stays the default.
- **Default window fits the default parts** (organizer feedback, 2026-12-14): 19:00 to 22:15 holds 15 minutes of setup, 45 of warmups, 30 of performances, a 15-minute break and 90 of jam exactly. A test keeps them in step.
- **Onboarding help** (organizer feedback, 2026-12-14): a "How a singer jam works" disclosure tops the form, and the Theme, Time plan and Deadlines headings have info buttons that show a short explanation (`HelpHeading`, a disclosure rather than a hover tooltip so it works on touch).
- **Date and time fields** (organizer's choice, 2026-12-14): React Aria Components, chosen over react-day-picker, Ark UI and the native inputs because it alone covers dates, times and a calendar, with touch screen reader testing. `DateField` (segments plus a calendar popover) and `TimeInput` (24-hour segments) render in the en-GB locale so the server and browser agree, and post `YYYY-MM-DD` and `HH:MM` through hidden inputs, so server actions are unchanged.
- **"Reveal" rather than "waive"** (organizer feedback, 2026-12-14): the UI says "ask surprise acts to reveal". The database column keeps its first name, `waive_days_before`, to avoid a migration; the code calls it `revealDaysBefore`.

## Risks / Trade-offs

- A leaked invite link lets strangers join → admin can regenerate the link and remove attendees.
- Lazy status changes mean a page open across the deadline may show stale state until refresh → acceptable at this scale.

## States

- Empty: no RSVPs yet shows the invite link with Copy. An attendee with no times shows "Whole evening".
- Error: Publish is blocked, with the reason inline, while required fields (date, time, title) are empty.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Event setup (admin)](../../mocks/add-event-setup/admin-event-setup.html)
- [Event home and your times (participant)](../../mocks/add-event-setup/participant-event-home.html)

## Open Questions

None. The first jam's date is not fixed in the plan: the organizer sets it in the app, and the default deadlines count back from it (organizer, 2026-12-11).
