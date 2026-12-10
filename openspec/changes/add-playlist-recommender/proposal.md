# Proposal

## Why

The heart of the jam is a playlist that everyone can prepare for. Picking it by hand from tens of songs and 15 singers' claims is slow and easy to get unfair. The app should propose good options that cover the most parts for the most people, let the organizer override freely, and then lock it early so singers can prepare.

## What Changes

- A recommender that fills the jam duration from accepted songs, ranking by part coverage first and materials completeness second, and making sure every singer with claims gets at least one song.
- Three options from the same pool: Most covered, Most inclusive, Best prepared.
- Ordering by singers' arrival and leave times, with flags when timing empties a part.
- Admin overrides: pin, exclude, reorder; pins survive re-runs.
- Reports beside each option: song completion, singer participation, time distribution.
- Locking the playlist and jam order, then a read-only prep page per singer.

Out of scope for v1: an optimization solver for large events (Phase 3).

## Capabilities

### New Capabilities
- `playlist-recommendation`: Proposing jam playlist options from claims and materials, admin overrides, and locking the final order.
- `playlist-reports`: Song completion, singer participation and time-distribution reports for a playlist.
- `singer-prep`: Each singer's personal view of their locked songs, parts and materials.

### Modified Capabilities
<!-- none -->

## Impact

- A pure TypeScript recommender module on the server, unit-tested in isolation.
- Event song gains a jam position; picked and locked statuses become used.
- Depends on `add-song-suggestions-and-part-claims` and `add-event-setup` (availability windows).
