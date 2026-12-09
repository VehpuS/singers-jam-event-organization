# Spec Delta

## Purpose

Lets the organizer seed an event's song pool for its theme and lets singers suggest more, with the organizer accepting or rejecting each with feedback.

## ADDED Requirements

### Requirement: Admin seeds songs
The system SHALL let the admin add songs to an event as initial suggestions, which are accepted immediately.

#### Scenario: Seed a song
- **WHEN** the admin adds a library song to the event
- **THEN** it appears in the event's pool with status accepted

### Requirement: Singers suggest songs
The system SHALL let attendees suggest songs for an event while it is open for suggestions.

#### Scenario: Suggest while open
- **WHEN** an attendee suggests a song while the event is open for suggestions
- **THEN** it appears in the pool with status suggested and the suggester's name

#### Scenario: Suggest after lock
- **WHEN** an attendee tries to suggest a song after the event is locked
- **THEN** the suggestion is refused

### Requirement: Review with feedback
The system SHALL let the admin accept or reject each suggestion, and SHALL require feedback text when rejecting.

#### Scenario: Off-theme rejection
- **WHEN** the admin rejects a suggestion with the feedback "Not operatic enough for this theme"
- **THEN** the suggestion's status becomes rejected and the suggester sees the feedback

#### Scenario: Reject without feedback
- **WHEN** the admin tries to reject a suggestion without feedback
- **THEN** the rejection is refused until feedback is given
