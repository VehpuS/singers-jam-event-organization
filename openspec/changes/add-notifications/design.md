# Design

## Context

About 15 singers, all already in a group chat with the organizer. iOS web push works only for installed PWAs (iOS 16.4+).

## Goals / Non-Goals

**Goals:**
- Quiet by default; no message a singer didn't opt into.
- The organizer stays the voice of the event.

**Non-Goals:**
- Email, SMS or WhatsApp API integration.

## Decisions

- **Inbox triggers:** suggestion accepted/rejected (with feedback), playlist locked, performance application decided, surprise reveal request, deadline reminders (3 days and 1 day before the lock).
- **Suggested message triggers:** "suggestions close in 3 days", "the playlist is locked, here's what to prep", "the <part> part on <song> is still open", event-day logistics. Each draft has copy-to-clipboard and, where push is on, "send as push".
- **Push:** Web Push with VAPID from the service worker; categories mirror the inbox triggers. The permission prompt appears only after a singer takes a first action (e.g. first claim), and on iOS only after the app is installed.

## Risks / Trade-offs

- Push setup on iOS is fiddly for users → inbox and suggested messages work without it, so push waits for v1.1.

## States

- Empty: the inbox says "Nothing yet: updates about the playlist and your parts appear here".
- Error: push blocked by the browser or not supported (iPhone without home-screen install) shows how to enable it instead of a dead switch.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Inbox and suggested messages](../../mocks/add-notifications/inbox-and-messages.html)

## Open Questions

None. Web push comes in v1.1 (organizer, 2026-12-11); v1 ships the in-app inbox and suggested messages.
