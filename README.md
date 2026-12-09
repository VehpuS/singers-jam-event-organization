# Singer Jam

A web app for organizing **singer jams**: evenings where singers of all levels meet for group warmups and exercises, a few performances, and a pre-planned playlist that everyone sings together, so people can prepare their harmonies ahead of time.

The organizer sets a theme, singers suggest songs and claim the parts they want to sing, the app proposes a playlist that covers the most parts for the most people, and on the night a shared screen runs the show.

## Status

Planning. There is no application code yet. The plan lives in [`openspec/`](openspec/) as [OpenSpec](https://github.com/Fission-AI/OpenSpec) change proposals, one per v1 feature area. v1 targets one in-house jam of about 15 singers.

## Plan at a glance

The changes are listed in build order. Each folder has a `proposal.md` (why and what), `design.md` (how, plus open questions), `tasks.md` (implementation checklist) and `specs/` (requirements and scenarios).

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

`openspec/specs/` is empty on purpose: specs describe what is built, and each change's specs move there when the change is implemented and archived.

**Not in v1:** co-organizers, chapters, importing from past events, after-event feedback, in-app sheet music rendering, email of any kind. Phase 2 (running it again) adds event cloning, imports from past events, co-organizers and feedback. Phase 3 (more people and chapters) adds chapters, 50+ singer events with a proper optimizer, an in-app MusicXML viewer and calendar export.

## Proposed stack

Not yet confirmed, except the choice of Neon over Supabase (Supabase free projects pause when idle, and jams are weeks apart): TypeScript, Next.js (App Router), Tailwind CSS + shadcn/ui, Neon Postgres (Free plan) + Drizzle ORM, Auth.js with Google sign-in, Neon Object Storage, Web Push (VAPID), installable PWA, hosted on Vercel. Details and free-tier limits are in [`add-app-foundation/design.md`](openspec/changes/add-app-foundation/design.md).

## Open questions

These are undecided. The specs follow the plan's current assumption where one is noted.

| Question | Current assumption | Where |
| --- | --- | --- |
| When is the first jam? | None; deadlines count back from it | add-event-setup |
| Should every singer get at least one song before filling by part coverage? | Yes, inclusion first | add-playlist-recommender |
| Does every invitee have a Google account, or is a magic-link fallback needed? | Google only | add-app-foundation |
| Store lyrics privately per event, or only link to lyrics sites? | Links only | add-song-suggestions-and-part-claims |
| Can all singers see who claimed which part? | Yes | add-song-suggestions-and-part-claims |
| Should claims have "want to sing" and "willing to cover" levels? | Yes | add-song-suggestions-and-part-claims |
| Is web push in v1 or v1.1? | Stretch goal for v1 | add-notifications |
| Is the proposed stack confirmed? | Proposed | add-app-foundation |
| Who builds v1? | Undecided | add-app-foundation |

## Working with OpenSpec

Install the CLI (Node.js 20.19+):

```sh
npm install -g @fission-ai/openspec@latest
openspec list            # changes in progress
openspec show add-event-setup
openspec validate --all --strict
```

To add the OpenSpec slash commands for your AI coding assistant, run `openspec init --tools <tool>` (for example `claude` or `cursor`) or `openspec update`. Project context for assistants is in [`openspec/config.yaml`](openspec/config.yaml).

When a change is implemented, run `openspec archive <change>` to move its specs into `openspec/specs/`.

## License

[MIT](LICENSE)
