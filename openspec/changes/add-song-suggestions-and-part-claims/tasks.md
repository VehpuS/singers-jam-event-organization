# Tasks

## 1. Library

- [x] 1.1 Song, part and material tables with revision history
  - `songs`, `parts`, `materials` in `src/db/schema.ts` (migration `0002_songs`). `src/lib/songs.ts` writes songs through `editShared`, with the parts in each snapshot, so an organizer can restore a whole song. Edits keep part ids, so claims and tracks stay attached.
- [x] 1.2 Song create/edit screens with inline part editing (mobile-first)
  - `SongForm` (`src/components/songs/song-form.tsx`): parts are added, renamed, set to voice part or role, marked optional and removed in place; they travel as JSON. `/events/[id]/songs/new` (suggest mode, with Mine and a link) and `/songs/[id]/edit` (composer, tags, range notes, lyrics).
- [x] 1.3 Material links and file upload to object storage (PDF, MusicXML, MIDI; 10 MB cap)
  - `/songs/[id]`: links by kind and part, and uploads sent straight from the browser to Neon Object Storage with a presigned POST (see `docs/operations/file-storage.md`). Without the storage variables the page offers links only.
- [x] 1.4 Materials completeness score and missing-items list
  - `completeness()` in `src/lib/song-fields.ts`; shown as "2 of 4 ready" with what's missing on the song pages, and as a summary in the admin table.

## 2. Suggestions

- [x] 2.1 Event song table with statuses and rejection feedback
  - `event_songs` (event, song) with status, suggester and feedback.
- [x] 2.2 Admin seeding from the library or a new song
  - The admin uses the same suggest screens ("Add a song"); their songs are accepted at once. Seeding works in draft too.
- [x] 2.3 Attendee suggestion flow gated by event status
  - `/events/[id]/songs/suggest`: search the library by title or show, suggest a match, or add a new song. Open only while the event is open.
- [x] 2.4 Admin review queue with accept / reject-with-feedback
  - `/events/[id]/admin/songs` (new Songs tab): waiting songs with Accept / Reject… (feedback required), accepted songs sorted by coverage, and rejected songs with their feedback. The singer sees the feedback under Mine.

## 3. Claims

- [x] 3.1 Part claim table with level (want / willing)
  - `part_claims` (event, part, user) with `want` or `willing`.
- [x] 3.2 Claim and withdraw UI on each accepted song
  - `/events/[id]/songs/[songId]`: Sing it / Change opens a sheet with the two levels and Take my name off.
- [x] 3.3 Coverage view per song and an "open parts" list for the event
  - Each part lists its singers; the song list has All / Mine / Open parts views with "Needs Éponine" and "2 of 3".

## 4. Checks

- [x] 4.1 Tests for status gates, rejection feedback rule and completeness scoring
  - `src/lib/songs.test.ts`, and `e2e/songs.spec.ts` for the suggest, review and claim flow plus the materials page; every new page is in the axe scan.
