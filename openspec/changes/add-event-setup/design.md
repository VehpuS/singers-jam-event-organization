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

- **Deadlines** are stored as offsets from the event start, so moving the date moves them. Defaults: suggestions close and playlist locks 7 days before; performance applications close at the same time; waive-surprise requests sent no later than 2 days before.
- **Status changes at deadlines** happen lazily (computed on read from the deadline) plus an explicit admin "lock now", so no cron job is needed on the free tier.
- **Invite link** is an unguessable token; anyone signed in who opens it becomes an attendee. The admin can revoke and regenerate it.
- **Availability window** (arrival, leave) is optional and only visible to the admin; other singers see "whole jam" or "leaves early".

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
