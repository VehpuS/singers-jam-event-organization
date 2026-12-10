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
- **Screen theme** defaults to dark (projectors wash out light backgrounds); the admin can switch it to light from the remote for bright rooms. In portrait, the screen drops the "Then" and end-time footer items to keep the song large.
- **Timer** is computed client-side from the timer start in show state, so a missed poll doesn't freeze it It always shows elapsed against the item's planned length ("2:41 of 3:00"). When paused, the screen and remote read "Paused" and the remote's Pause button becomes Resume.
- **Overrun:** the run of show builder and the screen footer show when the planned end runs past the event end ("Ends 22:15 · 15 min over").
- **Check-ins:** "I'm here" is the singer's primary action until they check in; offline taps are queued and sent on reconnect. "Leaving now" is a quiet row that opens a confirm dialog, never a large button that can be hit by accident.
- **Remote alerts** name the affected song and part ("Anything Goes (song 6) has no Reno now"), not only its number.
- **Lyrics on screen** come from the lyrics text stored on the song; a song without stored lyrics shows title, parts and singers only.

## Risks / Trade-offs

- Weak venue Wi-Fi → phones show the last known state with a "reconnecting" badge; the screen laptop can use a wired or hotspot connection.
- Polling adds load if events grow → swap to pub/sub later.

## States

- Empty: a segment with no items shows "Nothing planned" on the screen rather than a blank.
- Loading and offline: phones show the last known state with "Reconnecting…" and queue check-ins; the screen shows a small "Reconnecting" badge and keeps its timer running.
- Motion: the screen cross-fades between items (about 200 ms) and phones slide sheets up; both are skipped under `prefers-reduced-motion`.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Facilitation screen (TV)](../../mocks/add-live-show/facilitation-screen.html)
- [Admin remote and live participation](../../mocks/add-live-show/live-phones.html)
- [Run of show builder (admin)](../../mocks/add-live-show/run-of-show-builder.html)

## Open Questions

- None specific to this change.
