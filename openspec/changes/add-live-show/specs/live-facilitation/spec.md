# Spec Delta

## Purpose

Shows the run of show on a shared screen in the room and lets the organizer drive it from a phone.

## ADDED Requirements

### Requirement: Shared screen view
The system SHALL show on the facilitation screen the current segment, a timer, and what is next; for jam songs the title, who sings each part and the lyrics when stored; for performances the performers or "Surprise!".

#### Scenario: Jam song on screen
- **WHEN** the current item is a jam song
- **THEN** the screen shows its title, each part with its singers, and the next item

#### Scenario: Lyrics on screen
- **WHEN** the current jam song has stored lyrics
- **THEN** the screen shows the lyrics alongside the parts

#### Scenario: Surprise act on screen
- **WHEN** the current item is a surprise performance
- **THEN** the screen shows "Surprise!" instead of its title and performers

### Requirement: Screen theme and orientation
The system SHALL show the facilitation screen in a dark or light theme chosen by the admin (dark by default), and SHALL lay it out for both landscape and portrait screens.

#### Scenario: Bright room
- **WHEN** the admin switches the screen to the light theme
- **THEN** the shared screen shows dark text on a light background

#### Scenario: Rotated monitor
- **WHEN** the screen link is opened on a portrait display
- **THEN** the song, parts and lyrics stack in one column and stay readable from across the room

### Requirement: View-only pairing link
The system SHALL open the facilitation screen through a view-only link that needs no sign-in and allows no changes.

#### Scenario: Open on shared laptop
- **WHEN** the admin opens the pairing link on a laptop connected to a TV
- **THEN** the screen view shows without a sign-in and has no controls

### Requirement: Admin remote
The system SHALL let the admin move next, move back, pause or resume the timer, and skip an item from their phone.

#### Scenario: Skip a song
- **WHEN** the admin skips the current jam song
- **THEN** the screen and phones move to the following item

### Requirement: Update latency
The system SHALL reflect admin remote actions on the screen and on phones within about 2 seconds on a working connection.

#### Scenario: Next pressed
- **WHEN** the admin presses next
- **THEN** the screen shows the new item within about 2 seconds
