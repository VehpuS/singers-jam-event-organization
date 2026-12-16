# Design

## Context

A handful of acts per event. The performance segment defaults to 30 minutes.

## Goals / Non-Goals

**Goals:**
- Simple apply form on a phone.
- Surprise acts stay hidden from other singers until performed.

**Non-Goals:**
- Audition or voting flows.

## Decisions

- **Statuses:** applied → approved or declined; withdrawn by performers at any time before live.
- **Group acts:** the applicant adds other attendees as co-performers; all performers own the application.
- **Surprise:** title and performers show as "Surprise!" to everyone except the admin and the performers. A reveal request is a private message to the performers with accept/decline; default deadline 2 days before the event.
- **Applications close** with the lock deadline by default (configurable in `event-management`).
- **Overrun warning** when approved durations exceed the segment duration.

## Risks / Trade-offs

- A playback act needs audio at the venue → the application includes a playback link field and a note for tech needs.

## States

- Empty: no applications yet; for singers, "Applications close Thu 11 Feb".
- Error: applying after the deadline explains that applications are closed.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Performance applications](../../mocks/add-performance-applications/apply-and-review.html)

## Open Questions

- None specific to this change beyond the global ones in the README.
