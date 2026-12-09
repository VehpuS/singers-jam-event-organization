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
- **Lyrics**: v1 stores lyrics as a link unless the open question below decides otherwise.

## Risks / Trade-offs

- Wiki-style editing could be abused → edit history and admin revert (from `add-app-foundation`).
- Copyright on stored lyrics and sheet music → keep events invite-only and decide the lyrics question before building.

## Open Questions

- Lyrics on the shared screen: store pasted lyrics privately per event (copyright-safer), or only link out to lyrics sites?
- Can all singers see who claimed which part? The plan assumes yes, since it helps people fill gaps.
- Should a claim have two levels, "want to sing" and "willing to cover"? The data model has room for it; the specs below assume yes.
