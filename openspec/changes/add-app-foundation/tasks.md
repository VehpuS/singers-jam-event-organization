# Tasks

## 1. Repository and tooling

- [x] 1.1 Scaffold the app with the confirmed stack (TypeScript, Next.js App Router, Tailwind, shadcn/ui)
  - Next.js 16.5 with Cache Components off (see design.md). shadcn/ui is configured in `components.json`; the first components (`button`, `list`) are written in its style in `src/components/ui/`.
- [x] 1.2 Add lint, format and type-check scripts and a CI workflow that runs them on pull requests
  - `npm run lint`, `format:check`, `typecheck`, `test`; `.github/workflows/ci.yml` also runs `next build`.
- [x] 1.3 Create the Neon project (production + preview branches) and wire Drizzle migrations
  - Neon project created by the organizer. Schema in `src/db/schema.ts`, migrations in `drizzle/` (`npm run db:generate`), applied by `npm run db:migrate` over `DATABASE_URL_UNPOOLED`. Tests run the same migrations on in-memory PGlite.
- [x] 1.4 Create the Vercel project with environment variables for preview and production
  - Created by the organizer. `vercel-build` runs `env:check`, then migrations, then `next build`, so a deploy with a missing or malformed variable fails before it goes live.
- [x] 1.5 Environment variable naming schema in code, with a validation test
  - `src/env/schema.ts` lists every variable with its type, whether it is secret, and whether it is browser-safe. Naming rule: the service, then the thing, in capitals (`DATABASE_URL`, `AUTH_GOOGLE_ID`); `NEXT_PUBLIC_` only for browser-safe values. The integration names `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are kept.
  - `src/env/schema.test.ts` checks the naming rule and the checker; on Vercel (or with `ENV_CHECK=1`) it also checks the real environment. `npm run env:check` does the same from the command line. Both report names and problems only, never values.

## 2. Identity

- [x] 2.1 Configure the Google OAuth client and Auth.js with database sessions
  - `src/auth.ts` (Auth.js v5, Drizzle adapter, `session.strategy = "database"`), sign-in page at `/sign-in`. Needs a manual test on the deployed site.
- [x] 2.2 Create the user table (Google id, display name, email, avatar) and profile page with display-name editing
  - The Google id is `accounts.provider_account_id`. Profile at `/profile`; `publicProfile()` leaves out the email unless the viewer is the event admin.
- [x] 2.3 Implement account deletion per the user-identity spec
  - `/profile/delete`, confirmed by typing "delete". Owned rows cascade from `users`; `revisions.editor_id` is set to null and shown as "Deleted user". Tables added by later changes must reference `users` with `on delete cascade` (owned) or `set null` (shared).

## 3. Permissions

- [x] 3.1 Add a server-side permission helper for wiki-style vs. owned content and admin override
  - `src/lib/permissions.ts`: `assertCanEditShared`, `assertCanChangeOwned(actor, ownerIds)`, `assertCanRevert`, `assertCanAdminister`. `Actor.isAdmin` means admin of the event in question; add-event-setup computes it from the event.
- [x] 3.2 Add a revision table for wiki-style entities and an admin revert action
  - `revisions` stores each entity's full values after every edit; `editShared()` writes the entity and its revision in one transaction, `revertShared()` (admin only) restores a snapshot and records a `revert` row. Entity-specific revert buttons come with songs and exercises.
- [x] 3.3 Test that owned-content mutations by non-owners are rejected
  - `src/lib/permissions.test.ts` (crafted request from a non-owner changes nothing; owner withdraws; admin edits).

## 4. App shell

- [x] 4.1 Responsive layout and navigation for admin, participant, facilitation and live modes
  - `AppShell` + `TabNav`: bottom tabs on portrait phones, side rail on landscape phones, side navigation on wide screens. `src/lib/modes.ts` decides which modes a person gets per event status; the event-scoped tabs (Event, Songs, My prep, Inbox) and the mode screens arrive with their changes.
- [x] 4.2 Web manifest, icons and service worker so the app is installable
  - `src/app/manifest.ts`, icons in `public/icons/` (placeholder artwork), `public/sw.js` (no caching yet; push handlers come with add-notifications).
- [x] 4.3 Route guards for admin pages
  - `requireUser()` sends signed-out visitors to sign-in and back; `<AdminGuard>` shows a refusal to non-admins. No admin pages exist yet: add-event-setup wraps its admin pages in it and calls `assertCanAdminister` in their actions.
- [x] 4.4 Light/dark design tokens, theme follows the device with a per-device Light/Dark/Auto override
  - Tokens from `openspec/mocks/mock.css` in `src/app/globals.css`; `next-themes` stores the choice in the browser; picker on the profile page.
- [x] 4.5 Portrait and landscape layouts (side rail and two-column flow on landscape phones); no orientation lock in the manifest
  - `landscape-phone` Tailwind variant (landscape, at most 540px tall, under 1024px wide); `PageStack` flows sections into two columns there. Layout changes are CSS only, so rotating keeps scroll position and form input.
- [x] 4.6 Accessibility baseline: `field-line` token, 44px touch targets, native `<dialog>` sheets with Cancel, reduced motion; check each screen with an automated accessibility scan
  - `SheetRow` (`src/components/ui/sheet.tsx`): a native modal `<dialog>` with a visible Cancel; Esc, the back gesture and backdrop taps close it and focus returns to its row. First use: the display name on the profile page. Animations run only under `prefers-reduced-motion: no-preference`; text follows the OS size setting (root font size 100%).
  - `e2e/accessibility.spec.ts` (Playwright + axe, WCAG 2.2 AA tags) scans every screen in light and dark, on a portrait phone, a landscape phone and desktop, and checks width overflow, 44px touch targets, sheet Esc/focus return and reduced motion. Runs in CI against a production build and a throwaway Postgres.
- [x] 4.7 Shared empty, loading (skeleton) and error components per the states mock; admin tables stack into cards on narrow containers
  - `src/components/ui/states.tsx`: `EmptyState`, `ErrorBox`, `SkeletonList` (shown after 300 ms). Route-level `loading.tsx`, `error.tsx` and `not-found.tsx` use them; forms return what was typed so an error keeps the input. Sign-in errors come back to `/sign-in` with a one-line reason.
  - `StackTable` (`src/components/ui/stack-table.tsx`): a table that becomes stacked cards below about 600px of container width (container query), with explicit table roles so screen readers keep the structure. First real use comes with the admin screens in add-event-setup.

## 5. Operations

- [x] 5.1 Nightly `pg_dump` backup via scheduled GitHub Action, with a documented restore procedure
  - `.github/workflows/backup.yml`, encrypted with GPG because the repository is public; steps in `docs/operations/backup-and-restore.md`. Skips with a warning until the `DATABASE_URL_UNPOOLED` and `BACKUP_PASSPHRASE` secrets exist in the `production` environment (limited to `main`, no required reviewers); the job sets `environment: production`.

## Follow-ups

- [ ] Merge the Next.js agent rules block into `AGENTS.md` now that PR #2 has landed (`next.config.ts` sets `agentRules: false` until then so `next dev` doesn't create a competing `AGENTS.md`).
- [x] Confirm Vercel preview deployments use their own Neon branch: `vercel-build` runs migrations on every deploy, previews included. (Organizer, 2026-12-14: Neon makes a branch per preview.)
- [ ] "Add to your home screen" hint from the sign-in mock's welcome screen: belongs with joining by invite link in add-event-setup.
- [ ] Replace the placeholder app icon with final artwork.
