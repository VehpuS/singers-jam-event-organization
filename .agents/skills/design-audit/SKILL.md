---
name: design-audit
description: >
  UI and UX design audit for the singer jam web app in this repo. Use when
  tasks mention auditing the design, improving visual hierarchy, simplifying a
  screen, reviewing the HTML mocks in openspec/mocks, or polishing the admin,
  participant, live facilitation (shared screen) or live participation (phone)
  surfaces without changing core behavior.
---

# Design Audit for the Singer Jam App

Be exacting about hierarchy, spacing, typography, color, motion, and surface
discipline. Preserve product behavior unless the user explicitly approves a
behavior change.

The app is one responsive web app (Next.js, Tailwind CSS, shadcn/ui) with four
modes: admin, participant pre-event, live facilitation on a shared screen, and
live participation on phones.

## Startup: Project Discovery

Before forming an opinion, discover the current design context. Search in three
tiers and stop when you have enough.

### Tier 1: Known Files

Read these first when they exist and are relevant:

- `README.md` (decisions and open questions tables)
- `openspec/config.yaml` (product context and stack)
- `openspec/changes/<change>/design.md` for the change that owns the surface,
  especially its "Mocks" section
- `openspec/mocks/index.html`, `openspec/mocks/mock.css`,
  `openspec/mocks/<change>/*.html` (the agreed look)
- the app's Tailwind theme and global CSS, and `components/ui/` (shadcn/ui)

### Tier 2: Pattern Fallback

If Tier 1 is incomplete, search for:

- `**/globals.css`, `**/tailwind.config.*`, `**/*theme*`
- `**/app/**/page.tsx`, `**/app/**/layout.tsx`
- `**/components/**/*.tsx`
- `CLAUDE.md`, `AGENTS.md`
- the skills `laws-of-ux` and `modern-web-guidance`

### Tier 3: Live App or Mock Walkthrough

Run the app (or open the mocks) and inspect each audited screen in:

- light and dark theme
- portrait phone width (about 390px) and landscape / desktop
- empty, populated, loading and error states where they exist

Capture first-impression issues, navigation clarity, density, rhythm, and
whether the app feels like one system.

After discovery, summarize what you found and what context is still missing
before presenting recommendations.

## Standing Design Rules From the Organizer

These came from review of the mocks and apply to every surface:

- Every screen needs light and dark variants, and portrait and landscape.
- Nothing may be clipped or need horizontal scroll at phone width.
- Portrait phone screens stay calm: one job per screen, a large title, grouped
  lists, one primary action, details one tap deeper.
- The live facilitation screen is read from across a room: large type, high
  contrast, minimal chrome.

## Audit Protocol

### Step 1: Full Audit

Review each screen or surface against the 15 audit dimensions. Audit units:

- shared shell and navigation
- admin: event setup, playlist review and override, run of show
- participant: song suggestions, part claims, applications, availability
- live facilitation screen
- live participation on phones

Load `references/audit-dimensions.md` for the scoring criteria.

### Step 2: Apply the Jobs Filter

For every finding, decide whether the element should be removed, simplified, or
elevated. Load `references/jobs-filter.md` for the checklist.

### Step 3: Compile a Phased Plan

Organize findings into:

- Phase 1: critical hierarchy, usability, consistency, or responsiveness issues
- Phase 2: refinement of spacing, typography, color, alignment, and iconography
- Phase 3: polish in motion, empty states, loading states, and dialogs
- design-system updates: Tailwind tokens, shared components, deprecated patterns
- implementation notes: exact file, component, class or property, old value to
  new value when practical

Load `references/design-rules.md` while writing the plan.

### Step 4: Wait for Approval

Do not implement broad visual changes without presenting the phased plan first.
If the user asked for implementation immediately, still present a compact audit
summary and keep the first pass to the approved phase or the requested screen.

## Scope Discipline

Keep the work visual unless the user clearly asks for behavior changes.
Load `references/scope-discipline.md` for examples and the decision tree.

## After Implementation

After each approved phase:

1. Run focused validation for the touched surface (lint, typecheck, and a
   screenshot check in light/dark and portrait/landscape).
2. Summarize the before and after effect in screen-level terms.
3. If the change reveals a reusable design rule, propose adding it to the
   "Standing Design Rules" above or to the owning change's `design.md`.
4. Update `README.md` only if the change alters repo structure, workflow, or
   documented product direction.
5. Flag remaining unapproved phases instead of rolling straight into them.

Load `references/post-implementation.md` for the full closeout protocol.

## Reference Loading Strategy

| Step                      | Load                                |
| ------------------------- | ----------------------------------- |
| Starting audit            | `references/audit-dimensions.md`    |
| Filtering findings        | `references/jobs-filter.md`         |
| Writing the plan          | `references/design-rules.md`        |
| Handling gray areas       | `references/scope-discipline.md`    |
| Closing an approved phase | `references/post-implementation.md` |

For cognitive friction, also use `laws-of-ux`. For HTML/CSS/browser API
choices, use `modern-web-guidance`.
