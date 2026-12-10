# Proposal

## Why

On the night, everyone should know what is happening now and what is next without the organizer shouting. A shared screen runs the show, the organizer drives it from a phone, and singers see their next song on their own phones.

## What Changes

- A run-of-show builder: ordered segments (setup, warmups, performances, jam, breaks) with their items, fixed ahead of the event.
- A full-screen facilitation view for a TV or projector, opened through a view-only pairing link.
- The admin's phone as a remote: next, back, pause timer, skip.
- A live participation view on phones: now, next, when I'm up, my part and lyrics; "I'm here" and "leaving now" check-ins.
- Live updates by short polling (every 2 seconds) of a small show-state endpoint.

Out of scope for v1: after-event feedback and recap (Phase 2), a hosted pub/sub service.

## Capabilities

### New Capabilities
- `run-of-show`: Building the ordered segments and items of an event and tracking the live position in them.
- `live-facilitation`: The shared-screen view and the admin's remote control.
- `live-participation`: Singers' phone view during the event and their check-ins.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: segment, segment item, show state.
- Depends on `add-playlist-recommender`, `add-exercise-library` and `add-performance-applications` for the items it shows.
