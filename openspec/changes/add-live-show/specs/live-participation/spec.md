# Spec Delta

## Purpose

Gives singers in the room a phone view of what is happening now and next, and lets them check in and out.

## ADDED Requirements

### Requirement: Now and next on phones
The system SHALL show each attendee during a live event the current item, the next item, and how many items until their next song or act.

#### Scenario: Singer is up soon
- **WHEN** an attendee's next song is two items away
- **THEN** their phone shows that they are up in two items

### Requirement: My part for the current song
The system SHALL let an attendee open their part and the song's materials for the current song.

#### Scenario: Open my part
- **WHEN** an attendee who sings Alto on the current song opens it
- **THEN** they see their part and the song's materials

### Requirement: Check in and leave
The system SHALL let attendees mark "I'm here" and "leaving now", and SHALL show the admin who is present.

#### Scenario: Leaving needs confirmation
- **WHEN** an attendee taps "leaving now"
- **THEN** the app asks them to confirm before telling the admin

#### Scenario: Check in while offline
- **WHEN** an attendee taps "I'm here" while their phone is reconnecting
- **THEN** the check-in is kept and sent when the connection returns

#### Scenario: Singer leaves
- **WHEN** an attendee confirms "leaving now"
- **THEN** the admin sees them as gone and any part left without a present claimant on an upcoming song is flagged

### Requirement: Offline tolerance
The system SHALL keep showing the last known state with a reconnecting indicator when a phone loses its connection.

#### Scenario: Wi-Fi drops
- **WHEN** a phone misses several updates
- **THEN** it shows the last known now and next with a reconnecting indicator
