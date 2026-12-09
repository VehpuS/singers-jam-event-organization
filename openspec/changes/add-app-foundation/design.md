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

Proposed stack (from the product plan):

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript everywhere | One language for UI, server and the recommender |
| Web framework | Next.js (App Router) with React | Server rendering for fast mobile loads; mature PWA and push tooling |
| UI | Tailwind CSS + shadcn/ui | Accessible components, quick mobile-first screens |
| Database | Postgres on Neon (Free plan) | Scales to zero when idle instead of pausing the project (the reason Supabase was dropped on 2026-12-01) |
| Data access | Drizzle ORM + Neon serverless driver | Typed queries and migrations; works from serverless functions without a pooler |
| Auth | Auth.js with the Google provider, sessions in Neon | Matches the Google-only identity goal; not tied to one database host |
| File storage | Neon Object Storage | Sheet music / MusicXML / MIDI uploads; audio and video stay as links |
| Hosting | Vercel (app) + Neon (data) | Free tiers cover a 15-person event |

- **PWA:** the app ships a web manifest and service worker so it can be installed. Installation is required for web push on iOS (16.4+).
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

## Risks / Trade-offs

- Google-only sign-in may exclude a few invitees → magic-link fallback is an open question.
- Cold starts after idle add latency to the first request → acceptable for this use.
- Free-tier terms can change → re-check limits before the first event.

## Open Questions

- The stack above is proposed, not yet confirmed by the organizer (only the move from Supabase to Neon came from the organizer).
- Does every invitee have a Google account, or does v1 need an email magic-link fallback?
- Who builds it: the organizer, or should Claude open the first implementation PR?
- License for the repository (MIT was added as a placeholder).
