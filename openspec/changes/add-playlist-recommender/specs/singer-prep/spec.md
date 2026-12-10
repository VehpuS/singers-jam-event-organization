# Spec Delta

## Purpose

Gives each singer one page with their locked songs, their parts and the materials they need to prepare.

## ADDED Requirements

### Requirement: Personal prep page
The system SHALL show each attendee, once the playlist is locked, the songs they claimed parts on, in jam order, with their parts and that song's materials.

#### Scenario: Singer opens prep page
- **WHEN** an attendee with claims on 3 locked songs opens their prep page
- **THEN** they see those 3 songs in jam order with their parts and materials

### Requirement: Full playlist view
The system SHALL show every attendee the full locked playlist with each song's parts and claimants.

#### Scenario: Browse full playlist
- **WHEN** an attendee opens the locked playlist
- **THEN** every song is listed in order with its parts and who sings them

### Requirement: Read-only after lock
The system SHALL keep the playlist and claims read-only for attendees after lock, while still allowing materials to be added.

#### Scenario: Add a rehearsal track after lock
- **WHEN** an attendee adds a rehearsal track to a locked song
- **THEN** the material is saved and the playlist stays unchanged
