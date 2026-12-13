# Design

## Context

About 15 singers, tens of songs. Songs and materials outlive the event (wiki-style library); suggestions, review status and claims belong to one event.

## Goals / Non-Goals

**Goals:**
- Adding a song with its parts takes under a minute on a phone.
- Gaps (uncovered parts, missing materials) are visible to everyone so singers can fill them.

**Non-Goals:**
- Hosting audio or video files (links only, to stay within free-tier transfer).
- Rendering MusicXML in the app.

## Decisions

- **Parts** have a name, a kind (voice part or character role), an optional range note and a required flag. A song can mix both kinds (e.g. Elphaba, Glinda, Ensemble S/A/T/B).
- **Materials completeness** is a 0 to 1 score from four checks: lyrics, a reference recording, sheet music or MusicXML, and rehearsal tracks for every required part. Each check counts equally.
- **Event song statuses:** suggested → accepted or rejected (with feedback text); after the recommender runs, accepted songs can become picked, and at lock picked songs become locked.
- **Admin seeds** are created directly as accepted.
- **Uploads**: PDF, MusicXML (.xml, .musicxml, .mxl) and MIDI only, capped at 10 MB each.
- **Lyrics** are stored as plain text on the song (pasted by anyone, wiki-style) so the shared screen and phones can show them. A lyrics link also counts. The app is private and invite-only, so no extra copyright handling is needed.
- **Claim levels:** "want to sing" and "willing to cover". Claims and their levels are visible to every attendee so people can fill gaps.

## Risks / Trade-offs

- Wiki-style editing could be abused → edit history and admin revert (from `add-app-foundation`).
- Stored lyrics and sheet music are copyrighted → acceptable for private, invite-only use; events and the library are never public.

## States

- Empty: no songs yet (with Suggest a song), no open parts ("Every part has a singer"), nothing waiting for review.
- Loading: library matches appear as you type, and the list keeps its height.
- Error: a claim or suggestion that fails to save stays on screen with Try again. Suggestions after the deadline explain that suggestions are closed.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Song pool and review (admin)](../../mocks/add-song-suggestions-and-part-claims/admin-song-pool.html)
- [Song detail and part claims](../../mocks/add-song-suggestions-and-part-claims/song-detail-claims.html)
- [Suggest a song](../../mocks/add-song-suggestions-and-part-claims/suggest-song.html)

## Open Questions

- None. Lyrics storage, claim visibility and claim levels were decided by the organizer on 2026-12-10.
