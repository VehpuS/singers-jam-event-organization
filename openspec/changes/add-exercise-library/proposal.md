# Proposal

## Why

Each jam opens with about 45 minutes of warmups and exercises, led by the organizer or by singers who sign up. Good exercises are worth reusing, so they belong in a shared library rather than in one event.

## What Changes

- A shared, wiki-style exercise library: title, description, kind (warmup, technique, loop), intended duration, optional reference video.
- Loop exercises (human looper, built layer by layer) with ordered layer notes.
- Adding exercises to an event's warmup segment, led by the organizer or by a singer who signs up.
- Leader sign-ups are owned by the singer.

Out of scope for v1: importing exercises from past events (Phase 2; there are none yet).

## Capabilities

### New Capabilities
- `exercise-library`: Shared, reusable warmups and exercises, including loop exercises with layers.
- `exercise-leading`: Scheduling exercises in an event and signing up to lead them.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: exercise, exercise layer, event exercise.
- Depends on `add-event-setup`.
