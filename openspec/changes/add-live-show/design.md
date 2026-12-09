# Design

## Context

One room, one screen, about 15 phones, about 3 hours. Venue Wi-Fi may be weak.

## Goals / Non-Goals

**Goals:**
- Screen and phones reflect an admin action within about 2 seconds.
- The show keeps running if a phone drops off the network.

**Non-Goals:**
- Synchronized audio playback.

## Decisions

- **Run of show** = ordered segments, each with ordered items (exercise, performance, jam song, or free text). Default segments from `event-management` durations: setup, warmups, performances, break, jam. The jam segment's items come from the locked playlist in jam order.
- **Show state** is one row per event: current segment, current item, timer start and pause offset. The admin remote writes it; everyone else reads it.
- **Polling:** screen and phones fetch show state every 2 seconds (about 8 requests/second at 16 clients, trivial for the free tier). Keeps Neon awake during the event. A hosted pub/sub (Ably, Pusher) can replace it if events grow.
- **Pairing:** the facilitation screen opens through a separate view-only token link, so the shared laptop needs no sign-in.
- **Timer** is computed client-side from the timer start in show state, so a missed poll doesn't freeze it.
- **Lyrics on screen** depend on the lyrics open question; without stored lyrics, the screen shows title, parts and singers only.

## Risks / Trade-offs

- Weak venue Wi-Fi → phones show the last known state with a "reconnecting" badge; the screen laptop can use a wired or hotspot connection.
- Polling adds load if events grow → swap to pub/sub later.

## Open Questions

- Lyrics on the shared screen (see `add-song-suggestions-and-part-claims`).
