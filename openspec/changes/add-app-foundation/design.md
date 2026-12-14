# Design

## Context

Empty repository. One organizer, one event of about 15 people, events weeks apart. Everything must run on free tiers and survive long idle periods without manual wake-ups.

## Goals / Non-Goals

**Goals:**
- One developer can ship v1 in a few weekends.
- Idle weeks cost nothing and need no manual action.
- Collect the least personal data possible.

**Non-Goals:**
- Native apps.
- Multi-tenant chapters or co-organizer roles.

## Decisions

Stack, chosen for being simple, free to deploy, stable and well maintained (the organizer's priority, 2026-12-10):

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript everywhere | One language for UI, server and the recommender |
| Web framework | Next.js (App Router) with React | Server rendering for fast mobile loads; mature PWA and push tooling |
| UI | Tailwind CSS + shadcn/ui | Accessible components, quick mobile-first screens |
| Database | Postgres on Neon (Free plan) | Scales to zero when idle instead of pausing the project (the reason Supabase was dropped on 2026-12-01) |
| Data access | Drizzle ORM + Neon serverless driver | Typed queries and migrations; works from serverless functions without a pooler |
| Auth | Auth.js with the Google provider, sessions in Neon | Matches the Google-only identity goal; not tied to one database host |
| File storage | Neon Object Storage | Sheet music / MusicXML / MIDI uploads in the same account; generally available since September 2026, 5 GB on the Free plan; audio and video stay as links |
| Hosting | Vercel (app) + Neon (data) | Free tiers cover a 15-person event |

- **PWA:** the app ships a web manifest and service worker so it can be installed. Installation is required for web push on iOS (16.4+).
- **Mobile pattern:** each phone screen has one job and at most one primary action. A large title states where you are; content sits in grouped lists rather than stacked cards; secondary details and actions live one tap deeper (rows ending in a chevron, bottom sheets for short choices). Body text is 16px, touch targets at least 44px, and status colour is used only where something needs attention.
- **Themes:** all colours come from semantic design tokens (background, surface, ink, muted, accent, ok/warn/bad) with a light and a dark value each. The theme follows `prefers-color-scheme` unless the user picks Light or Dark (stored per device). Status colours keep their meaning in both themes and meet WCAG AA contrast.
- **Orientation:** layouts respond to the viewport's shape, not only its width. On phones in landscape the bottom tab bar becomes a side rail and card lists flow into two columns; single-purpose screens (sign-in, forms) split into two panes. The shared screen supports landscape (TV, projector) and portrait (rotated monitor, tablet on a stand). The manifest does not lock orientation.
- **Accessibility:** form field borders and switch tracks use a `field-line` token with at least 3:1 contrast against their background (WCAG 1.4.11); dividers can stay subtler. Bottom sheets and confirmations are native modal `<dialog>` elements with a visible Cancel, so Esc, the back gesture and focus return work without custom code. Icon-only buttons get accessible names; motion respects `prefers-reduced-motion`; text scales with the OS setting.
- **Permissions in server code:** every mutation checks the rule from `content-permissions` on the server; the client only hides controls.
- **Edit history:** wiki-style entities keep a revision row per edit (who, when, previous values) so the admin can revert.
- **Backup:** a scheduled GitHub Action runs `pg_dump` nightly and keeps the dumps as workflow artifacts or in object storage.

Neon Free plan limits (checked 2026-12-01 on neon.com pricing and FAQ pages):

| Limit | Expected use | Matters? |
| --- | --- | --- |
| 100 CU-hours / project / month | Event night is about 1 CU-hour | No |
| Scale to zero after 5 min idle (cannot be disabled) | First load after a quiet spell is slightly slower | No |
| 1 GB storage / project | A few MB of data | No |
| 5 GB egress / month, shared with object storage | Sheet music PDFs stay under 1 GB | Only if audio is uploaded |
| 6 h restore window, 1 manual snapshot | A mistake noticed next day can't be undone | Yes: nightly dump |

Implementation notes (2026-12-13):

- **Next.js 16.5, Cache Components off.** Almost every page depends on the signed-in singer, so plain request-time rendering is simpler than streaming every session read behind `<Suspense>`. Revisit if pages feel slow.
- **Environment variables** are defined once in `src/env/schema.ts`: name, type, secret or not, browser-safe or not. Naming rule: the service, then the thing, in capitals (`DATABASE_URL`, `AUTH_GOOGLE_ID`); `NEXT_PUBLIC_` only for browser-safe values. The checker reads values only to test them and reports names and problems, never values. Vercel builds run it first.
- **Database access:** `drizzle-orm/neon-serverless` (WebSocket pool, supports transactions) over the pooled `DATABASE_URL`; migrations over `DATABASE_URL_UNPOOLED`. When the URL points at a local Postgres (development, CI end-to-end tests), node-postgres is used instead, because the Neon driver speaks WebSockets that plain Postgres doesn't. Unit tests run the real migrations on in-memory PGlite, so they need no database.
- **Admin** is per event (the event's creator, from add-event-setup). The permission helpers take an `Actor` whose `isAdmin` is computed for the event being changed.
- **Edit history** stores each entity's full values after every edit rather than the previous values: reverting to a version means applying that version's snapshot, and the revert is itself a revision.
- **Account deletion** relies on foreign keys: owned rows reference `users` with `on delete cascade`, history rows with `on delete set null`.

## Risks / Trade-offs

- Google-only sign-in may exclude a few invitees → accepted for v1; another sign-in option can be added after the first working version if it is easy.
- Cold starts after idle add latency to the first request → acceptable for this use.
- Free-tier terms can change → re-check limits before the first event.

## States

- Empty, loading and error patterns are shared by every screen ([states mock](../../mocks/add-app-foundation/states.html)). An empty state says why it is empty and offers the next step. Loading uses skeleton rows the size of real rows, shown after 300 ms. An error says what happened and how to recover, and keeps the user's input.
- Sign-in: Google sign-in cancelled or failed returns to the invite screen with a one-line reason. An expired invite link explains that the organizer made a new one.
- Admin on a phone: admin screens are desktop-first, but they must stay usable on a phone. Tables become stacked cards below about 600px of container width (container queries), and the side nav becomes a menu. The organizer confirmed on 2026-12-11 that admin screens must work on phones as well as desktop.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Sign in and join](../../mocks/add-app-foundation/sign-in.html)
- [Empty, loading and error states](../../mocks/add-app-foundation/states.html)

## Open Questions

- Google sign-in on Vercel preview deployments: each preview has its own URL, and Google accepts only listed redirect URIs (no wildcards). The app supports Auth.js's redirect proxy: with `AUTH_REDIRECT_PROXY_URL=https://<production domain>/api/auth` set for Preview and Production (and the same `AUTH_SECRET` in both), previews sign in through production's callback. Waiting on the production domain to be confirmed.
