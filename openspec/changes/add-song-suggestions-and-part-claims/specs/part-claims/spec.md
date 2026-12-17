# Spec Delta

## Purpose

Lets singers say which parts they want to sing on an event's songs, so the app can see which songs have every part covered.

## ADDED Requirements

### Requirement: Claim a part
The system SHALL let attendees claim one or more parts on accepted event songs while the event is open for suggestions, with a level of "want to sing" or "willing to cover".

#### Scenario: Claim the Alto part
- **WHEN** an attendee claims the Alto part on an accepted song as "want to sing"
- **THEN** the claim is saved and the part shows them as a claimant

#### Scenario: Claim on a suggested song
- **WHEN** an attendee tries to claim a part on a song that is still only suggested
- **THEN** the claim is refused until the song is accepted

#### Scenario: Suggester's own part
- **WHEN** a singer suggests a new song and marks the part they will sing
- **THEN** their claim on that part is saved with the suggestion

### Requirement: Shared parts
The system SHALL allow several attendees to claim the same part and one attendee to claim parts on many songs.

#### Scenario: Two altos
- **WHEN** two attendees claim the Alto part on the same song
- **THEN** both are listed as claimants

### Requirement: Withdraw a claim
The system SHALL let attendees withdraw their own claims until the event is locked.

#### Scenario: Withdraw before lock
- **WHEN** an attendee withdraws a claim before the lock
- **THEN** the claim is removed and coverage updates

### Requirement: Claims visible to attendees
The system SHALL show every attendee who claimed each part and at which level.

#### Scenario: See other claims
- **WHEN** an attendee opens an accepted song
- **THEN** they see each part's claimants with "want to sing" or "willing to cover"

### Requirement: Coverage visible
The system SHALL show, for each event song, which required parts have at least one claimant and which are still open.

#### Scenario: Open part shown
- **WHEN** an attendee views a song whose Tenor part has no claimants
- **THEN** the Tenor part is shown as open
