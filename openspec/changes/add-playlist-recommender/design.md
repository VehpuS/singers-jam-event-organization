# Design

## Context

Inputs are small (tens of songs, about 15 singers), so a greedy algorithm in plain TypeScript is enough; no solver library.

## Goals / Non-Goals

**Goals:**
- Deterministic output for the same inputs, so re-runs don't shuffle without reason.
- Recompute reports instantly (well under a second) after each override.

**Non-Goals:**
- Globally optimal playlists.

## Decisions

**Scores per song**
- *Coverage* (primary): required parts with at least one claimant present at the song's slot, divided by required parts.
- *Materials* (secondary): completeness score from `song-library`; ranks songs of equal coverage and breaks ties.
- *Inclusion*: number of singers this song serves who have no other picked song yet.

**Steps**
1. Take accepted songs and their claims; compute coverage and materials.
2. Inclusion pass: while some singer with claims has no picked song, pick the fully covered song (else the best covered) serving the most of those singers. Ties go to materials.
3. Fill pass: add remaining songs by coverage, then materials, until the jam duration is used (song durations plus a configurable 1-minute changeover).
4. Order pass: songs whose singers leave early go near the start; songs whose singers arrive late go near the end. Re-check coverage per slot and flag parts emptied by timing.
5. Produce three options: **Most covered** (as above), **Most inclusive** (inclusion weighted above coverage), **Best prepared** (materials weighted above inclusion).

**Overrides:** pin (always in), exclude (never in), drag to reorder. Pins and exclusions are stored and respected on re-run.

**Claim levels:** "want to sing" and "willing to cover" claims both count toward coverage. The inclusion pass serves a singer through a song they want to sing where one exists, and falls back to a song they are willing to cover.

**Tie-break** of last resort: song title, then id, for determinism.

**Lock** copies the chosen option into event songs (picked → locked, with jam position). After lock, the order is fixed; the admin can still unlock explicitly before the event goes live, which notifies singers.

## Risks / Trade-offs

- Greedy picks can miss a better combination → admin overrides and three options cover that at this scale.
- Singers who claim only rare songs may still be left out if those songs can't be covered → the participation report makes this visible.

## States

- Empty: before the lock, My prep shows the lock date and a link to claim parts.
- Loading: "Building 3 playlist options…" with skeleton cards, typically a few seconds.
- Error: if the run fails, nothing changes, and pins and exclusions are kept.

## Mocks

Static HTML mocks of this change's key screens (open in a browser; sample data):

- [Playlist options (admin)](../../mocks/add-playlist-recommender/admin-playlist-options.html)
- [My prep (participant)](../../mocks/add-playlist-recommender/singer-prep.html)

## Open Questions

- None. The organizer confirmed on 2026-12-10 that the inclusion pass (every singer gets at least one song) comes before filling by coverage.
