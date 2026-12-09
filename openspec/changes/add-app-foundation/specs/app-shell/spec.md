# Spec Delta

## Purpose

Provides one responsive, installable web app that works on phones and desktops and switches between the admin, participant and live modes.

## ADDED Requirements

### Requirement: Responsive layout
The system SHALL be usable on phone screens and desktop screens without horizontal scrolling.

#### Scenario: Phone width
- **WHEN** a singer opens any participant page on a 360px-wide phone screen
- **THEN** all content and controls fit the width and remain usable

### Requirement: Installable app
The system SHALL be installable to a phone home screen and desktop as a progressive web app.

#### Scenario: Install on iPhone
- **WHEN** a singer adds the app to their iPhone home screen
- **THEN** it opens full-screen with the app's name and icon

### Requirement: Modes by role and event phase
The system SHALL show admin tools only to the event admin, and SHALL present participant pre-event views before the event and live views while the event is live.

#### Scenario: Singer opens a live event
- **WHEN** a singer opens an event whose status is live
- **THEN** they see the live participation view

#### Scenario: Non-admin cannot reach admin tools
- **WHEN** a singer who is not the event admin opens an admin page
- **THEN** access is refused
