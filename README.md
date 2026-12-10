# Singer Jam

A web app for organizing **singer jams**: evenings where singers of all levels meet for group warmups and exercises, a few performances, and a pre-planned playlist that everyone sings together, so people can prepare their harmonies ahead of time.

The organizer sets a theme, singers suggest songs and claim the parts they want to sing, the app proposes a playlist that covers the most parts for the most people, and on the night a shared screen runs the show.

## Status

Planning. There is no application code yet. The plan lives in [`openspec/`](openspec/) as [OpenSpec](https://github.com/Fission-AI/OpenSpec) change proposals, one per v1 feature area. v1 targets one in-house jam of about 15 singers.

## Plan at a glance

The changes are listed in build order. Each folder has a `proposal.md` (why and what), `design.md` (how, plus any open questions), `tasks.md` (implementation checklist) and `specs/` (requirements and scenarios).

| # | Change | Capabilities |
| --- | --- | --- |
| 1 | [`add-app-foundation`](openspec/changes/add-app-foundation/) | user-identity, content-permissions, app-shell |
| 2 | [`add-event-setup`](openspec/changes/add-event-setup/) | event-management, event-invitations |
| 3 | [`add-song-suggestions-and-part-claims`](openspec/changes/add-song-suggestions-and-part-claims/) | song-library, song-suggestions, part-claims |
| 4 | [`add-playlist-recommender`](openspec/changes/add-playlist-recommender/) | playlist-recommendation, playlist-reports, singer-prep |
| 5 | [`add-exercise-library`](openspec/changes/add-exercise-library/) | exercise-library, exercise-leading |
| 6 | [`add-performance-applications`](openspec/changes/add-performance-applications/) | performance-applications |
| 7 | [`add-live-show`](openspec/changes/add-live-show/) | run-of-show, live-facilitation, live-participation |
| 8 | [`add-notifications`](openspec/changes/add-notifications/) | in-app-notifications, suggested-messages, web-push |

HTML mocks of the key screens for every mode (admin, participant, shared screen, live phones) are in [`openspec/mocks/`](openspec/mocks/index.html); open `index.html` in a browser. Every mock has Light/Dark/Auto and Portrait/Landscape switches in its top bar. Each change's `design.md` links its mocks.

`openspec/specs/` is empty on purpose: specs describe what is built, and each change's specs move there when the change is implemented and archived.

**Not in v1:** sign-in without Google, co-organizers, chapters, importing from past events, after-event feedback, in-app sheet music rendering, email of any kind. Phase 2 (running it again) adds event cloning, imports from past events, co-organizers and feedback. Phase 3 (more people and chapters) adds chapters, 50+ singer events with a proper optimizer, an in-app MusicXML viewer and calendar export.

## Stack

The priority is to keep things simple, free to deploy, and built on stable, well-maintained tools. Neon replaced Supabase because Supabase free projects pause when idle, and jams are weeks apart.

TypeScript, Next.js (App Router), Tailwind CSS + shadcn/ui, Neon Postgres (Free plan) + Drizzle ORM, Auth.js with Google sign-in, Neon Object Storage, Web Push (VAPID), installable PWA, hosted on Vercel. Details and free-tier limits are in [`add-app-foundation/design.md`](openspec/changes/add-app-foundation/design.md).

## Decisions

Settled by the organizer on 2026-12-10:

| Question | Decision | Where |
| --- | --- | --- |
| Should every singer get at least one song before filling by part coverage? | Yes, inclusion first | add-playlist-recommender |
| How are lyrics handled? | Stored as text on the song and shown on screen; the app is private, invite-only use | add-song-suggestions-and-part-claims, add-live-show |
| Can all singers see who claimed which part? | Yes | add-song-suggestions-and-part-claims |
| Do claims have "want to sing" and "willing to cover" levels? | Yes | add-song-suggestions-and-part-claims |
| Sign-in without a Google account? | Not in v1; add later, after a first working version, if it is easy | add-app-foundation |
| Stack | As above: simple, free, stable | add-app-foundation |
| License | MIT, revisit only if a dependency requires it | LICENSE |

## Open questions

| Question | Where |
| --- | --- |
| When is the first jam? Deadlines and the build timeline count back from it. | add-event-setup |
| Who builds v1? | add-app-foundation |
| Is web push in v1 or v1.1? The plan has it as a stretch goal. | add-notifications |
| Will the organizer use admin screens on a phone? (Default: yes, tables stack into cards.) | add-app-foundation |

## Working with OpenSpec

Install the CLI (Node.js 20.19+):

```sh
npm install -g @fission-ai/openspec@latest
openspec list            # changes in progress
openspec show add-event-setup
openspec validate --all --strict
```

The OpenSpec skills for Claude Code are committed in `.agents/skills/` (symlinked from `.claude/skills/`), together with a few workflow and design skills. [AGENTS.md](AGENTS.md) lists them and describes the implementation loop. For another assistant, run `openspec init --tools <tool>` (for example `cursor`). Project context for assistants is in [`openspec/config.yaml`](openspec/config.yaml).

When a change is implemented, run `openspec archive <change>` to move its specs into `openspec/specs/`.

## License

[MIT](LICENSE)
