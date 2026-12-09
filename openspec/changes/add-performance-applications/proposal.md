# Proposal

## Why

About 30 minutes of each jam are performances. Singers apply, alone or in groups, and some want their act to stay a surprise. The organizer needs to review applications and fit them into the segment.

## What Changes

- Performance applications: performers (one or more attendees), title, style (acoustic, a cappella, playback), duration, surprise flag.
- Admin approval, decline and ordering within the performance segment.
- Surprise handling: hidden as "Surprise" from everyone but the admin; the admin can privately ask the performers to waive the surprise, and they decide.
- Applications are owned by their performers.

Out of scope for v1: uploading playback tracks (stay as links).

## Capabilities

### New Capabilities
- `performance-applications`: Applying to perform, admin review and ordering, and surprise handling.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: performance, performance performer.
- Depends on `add-event-setup` and the permission model in `add-app-foundation`.
