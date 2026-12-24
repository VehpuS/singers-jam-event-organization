# Design context: Singer jam

Read by the design skills (`design-audit`, `ui-consistency`, `laws-of-ux`, `ui-mocks`). Keep it to facts and agreed rules. Mark unknowns `TODO`.

The rules below were moved here from this repo's own copies of those skills, which the shared versions from VehpuS/skills replaced.

## Product and users

- What the app does: one responsive web app for organizing a singer jam: events, song suggestions and part claims, applications, a playlist, a run of show, and the live show.
- Who uses it, and where: an organizer (admin) at a desk or on a phone; about 15 singers on their phones before and during the jam; a shared screen in the room during the live show.
- Modes: admin, participant before the event, live facilitation on a shared screen, live participation on phones.
- The feel it should have: calm. Portrait phone screens do one job each. TODO: anything more, in the organizer's words.

## Platforms and frames

| Frame | Size | Notes |
|---|---|---|
| Phone portrait | 412 × 839 | Playwright project `phone` (Pixel 7) |
| Phone landscape | 863 × 360 | `phone-landscape` |
| Desktop | 1280 × 720 | `desktop` (Desktop Chrome) |
| Shared screen | TODO | the live facilitation screen, read from across a room |

Platform conventions: web defaults. Accessibility target: WCAG 2.2 AA, 44 × 44 px touch targets, light and dark themes, axe checks in `e2e/accessibility.spec.ts`.

## Design system

- Tokens and theme: `src/app/globals.css` (Tailwind CSS theme with a light and a dark value per token; names follow shadcn/ui). Theme switching: `src/components/theme-provider.tsx` and `theme-picker.tsx` (Auto follows the device; Light and Dark override it per device).
- Components: shadcn/ui-style primitives in `src/components/ui/`; icons from `lucide-react`.
- Rules agreed with the organizer, from review of the mocks:
  - Every screen has light and dark variants, and portrait and landscape.
  - Nothing is clipped or needs horizontal scrolling at phone width.
  - Portrait phone screens stay calm: one job per screen, a large title, grouped lists, one primary action, details one tap deeper.
  - The live facilitation screen is read from across a room: large type, high contrast, minimal chrome.
  - UI work matches the agreed mocks in `openspec/mocks/`.

## Surfaces

| Surface | Files | Notes |
|---|---|---|
| App shell and navigation | `src/components/app-shell.tsx`, `tab-nav.tsx`, `page-title.tsx` | |
| Sign-in | `src/app/sign-in/` | |
| Home and event list | `src/app/(app)/page.tsx` | |
| Event setup | `src/app/(app)/events/new/`, `src/components/events/event-form.tsx` | admin |
| Event page, RSVP, invites | `src/app/(app)/events/[eventId]/`, `src/app/(app)/i/[token]/` | participant |
| Event admin and attendees | `src/app/(app)/events/[eventId]/admin/` | admin |
| Availability | `src/app/(app)/events/[eventId]/times/` | participant |
| Profile | `src/app/(app)/profile/` | |
| Planned: suggestions and part claims, applications, playlist review, run of show, live facilitation screen, live phones | `openspec/changes/<change>/`, mocks in `openspec/mocks/<change>/` | not built yet |

## States to check

Empty, populated, loading and error where they exist, signed out and signed in, admin and participant, in light and dark, portrait and landscape.

## Mocks

- Folder: `openspec/mocks/` with one folder per change and the shared `mock.css` (see the `ui-mocks` skill)
- Gallery: `openspec/mocks/index.html`

## Running the app for a walkthrough

- Start: `npm run dev` (needs the environment in `.env.example`; `npm run env:check` checks it).
- Browser tests that drive these screens: `e2e/` (`npm run test:e2e`; the fixtures in `e2e/fixtures.ts`, server on port 3100).

## Out of scope for design work

Change only with the user's approval of a behavior change:

- the database schema, Drizzle models and server actions, unless the design needs new UI state
- the playlist recommender and the coverage and participation calculations
- Auth.js sign-in
- notification rules (nothing sends without the admin's tap)
- live-show sync
- navigation, permissions and what other singers can see

## Companion skills

`laws-of-ux`, `ui-consistency`, `ui-mocks`, `modern-web-guidance`.

## What emulation cannot show

Push notifications on real phones, the shared screen in a real room, live sync between the screen and phones on a real network, screen readers.
