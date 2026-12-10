# Spec Delta

## Purpose

Shows the organizer how complete each song is, how much each singer sings, and how many singers are present across the jam, for any playlist option.

## ADDED Requirements

### Requirement: Song completion report
The system SHALL show, for each song in a playlist, covered required parts out of required parts with the missing parts named, and a materials checklist.

#### Scenario: Missing part named
- **WHEN** a playlist contains a song with Soprano, Alto and Tenor claimed but no Bass
- **THEN** the report shows 3 of 4 parts covered and names Bass as missing

### Requirement: Singer participation report
The system SHALL show, for each attendee, the number of songs they sing in and the percentage of the playlist that represents, counting only songs inside their availability window.

#### Scenario: Partial participation
- **WHEN** a singer has claims on 4 of the 12 songs in a playlist and is present for all 4
- **THEN** the report shows 4 songs and 33%

### Requirement: Time distribution report
The system SHALL show how many attendees are present in each 15-minute slot of the jam.

#### Scenario: Drop-off visible
- **WHEN** three singers leave 60 minutes into a 90-minute jam
- **THEN** the last two 15-minute slots show three fewer singers present

### Requirement: Live recompute
The system SHALL recompute all reports immediately after any override.

#### Scenario: Reorder
- **WHEN** the admin drags a song to a later slot
- **THEN** the reports update to reflect the new order without a page reload
