# Design

## Context

The warmup segment is a short ordered list of exercises, each with an intended duration. Some are loop exercises where singers add one layer at a time.

## Goals / Non-Goals

**Goals:**
- The organizer can fill the warmup segment from the library in a few taps.
- The segment shows when planned durations overrun the configured segment length.

**Non-Goals:**
- Recording or playing back loops in the app.

## Decisions

- **Exercise kinds:** warmup, technique, loop. Loop exercises carry ordered layers, each with a short note (e.g. "Layer 2: altos on 'doo' off-beat").
- **Event exercise** links an exercise to an event with a position and a leader (organizer by default, or the singer who signed up).
- **Sign-up flow:** a singer can suggest a library exercise and offer to lead it; the admin approves it into the segment. The sign-up is owned by that singer.
- **Overrun warning** when the sum of intended durations exceeds the warmup segment duration; it is a warning, not a block.

## Risks / Trade-offs

- Wiki edits to an exercise change it for every event that uses it → acceptable in v1 (one event); revisit with Phase 2 import.

## States

- Empty: a new event has no exercises ("Add from the library"); an empty search suggests clearing filters.
- Error: a reference video link that can't be opened is flagged on the exercise.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Warmup planner (admin)](../../mocks/add-exercise-library/admin-warmup-planner.html)

## Open Questions

- None specific to this change beyond the global ones in the README.
