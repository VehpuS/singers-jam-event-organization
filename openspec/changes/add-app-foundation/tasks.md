# Tasks

## 1. Repository and tooling

- [ ] 1.1 Scaffold the app with the confirmed stack (TypeScript, Next.js App Router, Tailwind, shadcn/ui)
- [ ] 1.2 Add lint, format and type-check scripts and a CI workflow that runs them on pull requests
- [ ] 1.3 Create the Neon project (production + preview branches) and wire Drizzle migrations
- [ ] 1.4 Create the Vercel project with environment variables for preview and production

## 2. Identity

- [ ] 2.1 Configure the Google OAuth client and Auth.js with database sessions
- [ ] 2.2 Create the user table (Google id, display name, email, avatar) and profile page with display-name editing
- [ ] 2.3 Implement account deletion per the user-identity spec

## 3. Permissions

- [ ] 3.1 Add a server-side permission helper for wiki-style vs. owned content and admin override
- [ ] 3.2 Add a revision table for wiki-style entities and an admin revert action
- [ ] 3.3 Test that owned-content mutations by non-owners are rejected

## 4. App shell

- [ ] 4.1 Responsive layout and navigation for admin, participant, facilitation and live modes
- [ ] 4.2 Web manifest, icons and service worker so the app is installable
- [ ] 4.3 Route guards for admin pages
- [ ] 4.4 Light/dark design tokens, theme follows the device with a per-device Light/Dark/Auto override
- [ ] 4.5 Portrait and landscape layouts (side rail and two-column flow on landscape phones); no orientation lock in the manifest
- [ ] 4.6 Accessibility baseline: `field-line` token, 44px touch targets, native `<dialog>` sheets with Cancel, reduced motion; check each screen with an automated accessibility scan
- [ ] 4.7 Shared empty, loading (skeleton) and error components per the states mock; admin tables stack into cards on narrow containers

## 5. Operations

- [ ] 5.1 Nightly `pg_dump` backup via scheduled GitHub Action, with a documented restore procedure
