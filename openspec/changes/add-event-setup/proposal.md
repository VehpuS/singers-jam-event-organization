# Proposal

## Why

The organizer needs to create the first jam, give it a theme and a shape (segments and deadlines), and get singers into it. Every later feature hangs off an event and its attendees.

## What Changes

- Create and edit an event: title, date, venue, start and end time, theme (title + description).
- Configurable segment durations with defaults: 45 min warmups/exercises, 30 min performances, 90 min jam, remaining time for setup and breaks (about 3 h total).
- Configurable deadlines counted back from the event date; default lock 7 days before.
- Event lifecycle: draft → open for suggestions → locked → live → done.
- Invite-only access through an invite link; RSVP; optional arrival and leave times.

Out of scope for v1: cloning past events, co-organizers, calendar export.

## Capabilities

### New Capabilities
- `event-management`: Creating an event, its theme, segment durations, deadlines and lifecycle status.
- `event-invitations`: Invite links, RSVPs and singers' optional availability windows.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: event, attendee (invitation + RSVP + availability + notification opt-ins).
- Depends on `add-app-foundation`.
