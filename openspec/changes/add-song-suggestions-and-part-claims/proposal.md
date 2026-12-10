# Proposal

## Why

The jam's playlist is built by the group: the organizer sets a theme and seeds songs, singers suggest more and say which parts they want to sing. Part claims are what let the app find songs where every harmony is covered, and the materials let singers prepare.

## What Changes

- A shared, wiki-style song library: songs, their parts (voice parts and/or character roles), and materials.
- Materials as links (streaming/audio, lyrics, video, rehearsal tracks per part), lyrics pasted as text, and file upload for sheet music, MusicXML and MIDI (download only).
- A materials completeness score per song.
- Event song suggestions: the admin seeds songs, attendees suggest more while the event is open, the admin accepts or rejects with feedback.
- Part claims: attendees mark which parts they want to sing (or are willing to cover) on accepted songs; everyone can see who claimed what.

Out of scope for v1: in-app sheet music rendering or per-part playback (Phase 3), importing songs from past events (Phase 2).

## Capabilities

### New Capabilities
- `song-library`: Songs, parts, materials and each song's materials completeness, shared across events.
- `song-suggestions`: Suggesting songs for an event's theme and the admin's accept/reject review with feedback.
- `part-claims`: Singers claiming parts on an event's songs.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: song, part, material, event song, part claim.
- Object storage bucket for sheet music uploads.
- Depends on `add-event-setup`.
