# Spec Delta

## Purpose

Defines the event's ordered segments and items ahead of time and tracks where the show is while it runs.

## ADDED Requirements

### Requirement: Build the run of show
The system SHALL let the admin arrange the event's segments (setup, warmups, performances, jam, breaks) and their items in order, using the configured segment durations.

#### Scenario: Default run of show
- **WHEN** the admin opens the run-of-show builder for a new event
- **THEN** it lists setup, warmups, performances, break and jam segments with the configured durations

### Requirement: Jam order comes from the locked playlist
The system SHALL fill the jam segment with the locked playlist in jam order.

#### Scenario: Locked playlist
- **WHEN** the playlist is locked
- **THEN** the jam segment's items are the locked songs in their locked order

### Requirement: Track live position
The system SHALL keep one current segment and item per live event, with a timer for the current item.

#### Scenario: Advance
- **WHEN** the admin advances to the next item
- **THEN** the current item changes and its timer starts from zero
