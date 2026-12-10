# Spec Delta

## Purpose

Keeps a shared library of songs, their singable parts and their preparation materials, reusable across events.

## ADDED Requirements

### Requirement: Songs
The system SHALL let signed-in users add songs with a title, artist or show, composer, duration and tags.

#### Scenario: Add a song
- **WHEN** a singer adds "Defying Gravity" from Wicked with a duration of 6 minutes
- **THEN** the song appears in the library with those details

### Requirement: Parts
The system SHALL let users define a song's parts, each with a name, a kind (voice part or character role), an optional range note and a required flag.

#### Scenario: Mixed part kinds
- **WHEN** a singer adds the parts Elphaba (role), Glinda (role) and Ensemble Alto (voice part) to a song
- **THEN** the song lists all three parts with their kinds

### Requirement: Materials
The system SHALL let users attach materials to a song or to one of its parts, as links (streaming or audio, lyrics, video, rehearsal track), as pasted lyrics text, or as uploaded files (PDF sheet music, MusicXML, MIDI).

#### Scenario: Rehearsal track for a part
- **WHEN** a singer adds a rehearsal-track link to the Alto part
- **THEN** it is shown under that part with who added it

#### Scenario: Paste lyrics
- **WHEN** a singer pastes a song's lyrics as text
- **THEN** the lyrics are saved on the song and count toward its lyrics check

#### Scenario: Disallowed upload
- **WHEN** a user uploads an audio file
- **THEN** the upload is refused with a message to add audio as a link

### Requirement: Materials completeness
The system SHALL compute a materials completeness score from 0 to 1 for each song from four equal checks: lyrics, a reference recording, sheet music or MusicXML, and rehearsal tracks for every required part.

#### Scenario: Half complete
- **WHEN** a song has lyrics and a reference recording but no sheet music and no rehearsal tracks
- **THEN** its completeness is 0.5 and the missing items are listed
