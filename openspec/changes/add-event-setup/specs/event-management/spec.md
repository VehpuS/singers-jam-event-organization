# Spec Delta

## Purpose

Lets the organizer create a jam event, set its theme, time plan and deadlines, and move it through its lifecycle.

## ADDED Requirements

### Requirement: Create an event
The system SHALL let a signed-in user create an event with a title, date, venue, start time, end time, and a theme made of a title and description; the creator SHALL become the event admin.

#### Scenario: Organizer creates an event
- **WHEN** a user submits a new event with title, date, start and end time and a theme
- **THEN** the event is created in draft status with that user as admin

### Requirement: Configurable segment durations
The system SHALL let the admin set the duration of each segment kind, defaulting to 45 minutes of warmups and exercises, 30 minutes of performances and 90 minutes of jam.

#### Scenario: Defaults applied
- **WHEN** an event is created without custom durations
- **THEN** it has 45 minutes of warmups and exercises, 30 minutes of performances and 90 minutes of jam

#### Scenario: Admin shortens the jam
- **WHEN** the admin sets the jam duration to 75 minutes
- **THEN** the playlist recommender fills 75 minutes for that event

### Requirement: Configurable deadlines
The system SHALL let the admin set deadlines relative to the event date, defaulting to closing suggestions and locking the playlist 7 days before the event.

#### Scenario: Default lock deadline
- **WHEN** an event on 2027-02-14 is created with default deadlines
- **THEN** suggestions close and the playlist locks on 2027-02-07

#### Scenario: Event date moves
- **WHEN** the admin moves the event date one week later
- **THEN** every deadline moves one week later

### Requirement: Event lifecycle
The system SHALL move each event through the statuses draft, open for suggestions, locked, live and done, and SHALL only allow each singer action in the statuses that permit it.

#### Scenario: Publish
- **WHEN** the admin publishes a draft event
- **THEN** its status becomes open for suggestions and invitees can see it

#### Scenario: Lock deadline passes
- **WHEN** the lock deadline passes on an event that is open for suggestions
- **THEN** its status becomes locked and new song suggestions are refused

#### Scenario: Admin locks early
- **WHEN** the admin locks the event before the deadline
- **THEN** its status becomes locked immediately
