# Spec Delta

## Purpose

Proposes jam playlists that cover the most parts for the most singers, lets the organizer override them, and locks the final order so singers can prepare.

## ADDED Requirements

### Requirement: Fill the jam duration
The system SHALL propose playlists drawn only from accepted event songs whose total duration, including a configurable changeover per song (default 1 minute), does not exceed the jam segment duration.

#### Scenario: Fits the jam
- **WHEN** the admin runs the recommender for a 90-minute jam
- **THEN** each proposed option's song durations plus changeovers total 90 minutes or less

### Requirement: Coverage first, materials second
The system SHALL rank songs by part coverage first and materials completeness second when filling a playlist.

#### Scenario: Equal coverage
- **WHEN** two songs both have all required parts covered and only one slot remains
- **THEN** the song with the higher materials completeness is picked

### Requirement: Every singer gets a song
The system SHALL, before filling by coverage, pick songs until every attendee with at least one claim has at least one picked song, where such a song exists.

#### Scenario: Singer with one niche claim
- **WHEN** a singer's only claim is on a song with partial coverage and no other picked song includes them
- **THEN** the Most covered and Most inclusive options include a song that features that singer, if one exists that fits the duration

### Requirement: Order by availability
The system SHALL order picked songs so that songs featuring singers who leave early come earlier and songs featuring singers who arrive late come later, and SHALL flag any part left without a present claimant at its slot.

#### Scenario: Early leaver
- **WHEN** a singer leaves 30 minutes into the jam and is the only claimant of a part on a picked song
- **THEN** that song is scheduled within the first 30 minutes, or flagged if it cannot be

### Requirement: Three options
The system SHALL offer three options from the same pool: Most covered, Most inclusive and Best prepared.

#### Scenario: Options shown
- **WHEN** the admin runs the recommender
- **THEN** three named options are shown side by side with their reports

### Requirement: Deterministic results
The system SHALL produce the same options for the same inputs.

#### Scenario: Re-run without changes
- **WHEN** the admin runs the recommender twice with no changes in between
- **THEN** both runs produce identical options

### Requirement: Admin overrides
The system SHALL let the admin pin a song in, exclude a song, and reorder songs, and SHALL keep pins and exclusions when the recommender is re-run.

#### Scenario: Pin survives re-run
- **WHEN** the admin pins a song and re-runs the recommender
- **THEN** every option includes the pinned song

#### Scenario: Exclude
- **WHEN** the admin excludes a song
- **THEN** no option includes it

### Requirement: Lock playlist
The system SHALL let the admin lock one option as the event's playlist, fixing its songs and jam order, and SHALL lock it automatically at the lock deadline if the admin has chosen an option.

#### Scenario: Admin locks
- **WHEN** the admin locks the Most covered option
- **THEN** its songs become the event's locked playlist in that order and attendees are notified

#### Scenario: Claims after lock
- **WHEN** an attendee tries to change a claim after the playlist is locked
- **THEN** the change is refused
