# Spec Delta

## Purpose

Lets singers who want it receive event notifications on their phone or desktop through opt-in web push.

## ADDED Requirements

### Requirement: Opt-in per category
The system SHALL send push notifications only for categories a user has turned on, and all categories SHALL be off by default.

#### Scenario: Default off
- **WHEN** a new attendee joins an event
- **THEN** they receive no push notifications

### Requirement: Ask after first action
The system SHALL ask for push permission only after the user's first action in an event, never on first visit, and on iOS only after the app is installed.

#### Scenario: First claim
- **WHEN** an attendee makes their first part claim on an installed app
- **THEN** they are offered push notifications

### Requirement: Turn off
The system SHALL let users turn off any category or all push at any time.

#### Scenario: Turn off all
- **WHEN** a user turns off push
- **THEN** no further push notifications are sent to them
