# Proposal

## Why

Nothing exists yet. Every later change (events, songs, playlist, live show) needs a running app, a signed-in user and one rule for who can edit what. This change lays that foundation so the first jam can be built on it.

## What Changes

- Scaffold the web app and deploy it on free hosting.
- Google sign-in with a minimal profile (display name, email, avatar).
- Account deletion that removes personal data but keeps shared wiki edits unattributed.
- One permission model: shared wiki-style content vs. person-owned content, with an admin override.
- A responsive, installable (PWA) app shell with navigation for the four modes, light and dark themes, and layouts for portrait and landscape.
- A nightly database backup, because the free database plan keeps only 6 hours of restore history.

Out of scope for v1: sign-in without Google (a possible later addition once the first version works, if it is easy), co-organizers, chapters.

## Capabilities

### New Capabilities
- `user-identity`: Signing in with Google, the stored profile, and account deletion.
- `content-permissions`: Who can create, edit, revert and withdraw shared vs. owned content.
- `app-shell`: Responsive, installable app frame and the four modes it switches between.

### Modified Capabilities
<!-- none: no specs exist yet -->

## Impact

- New codebase (stack in design.md).
- External services: Google OAuth client, Neon project, Vercel project, GitHub Actions for the backup job.
