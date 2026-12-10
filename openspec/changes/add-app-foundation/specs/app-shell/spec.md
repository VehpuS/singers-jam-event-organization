# Spec Delta

## Purpose

Provides one responsive, installable web app that works on phones and desktops and switches between the admin, participant and live modes.

## ADDED Requirements

### Requirement: Responsive layout
The system SHALL be usable on phone screens and desktop screens without horizontal scrolling.

#### Scenario: Phone width
- **WHEN** a singer opens any participant page on a 360px-wide phone screen
- **THEN** all content and controls fit the width and remain usable

### Requirement: Light and dark themes
The system SHALL offer a light and a dark theme, follow the device's theme by default, and let each user override it with Light, Dark or Auto on that device.

#### Scenario: Device in dark mode
- **WHEN** a user whose phone is set to dark mode opens the app with the theme on Auto
- **THEN** the app uses the dark theme

#### Scenario: Manual override
- **WHEN** a user picks Light while their device is in dark mode
- **THEN** the app uses the light theme on that device until they change it

### Requirement: Portrait and landscape
The system SHALL keep every screen usable in both portrait and landscape orientation, re-laying out content when a phone is rotated rather than only stretching it.

#### Scenario: Phone rotated to landscape
- **WHEN** a singer rotates their phone to landscape on a screen with bottom navigation
- **THEN** the navigation moves to a side rail and the content flows into the wider space without horizontal scrolling

#### Scenario: Rotation keeps place
- **WHEN** a user rotates their device mid-task
- **THEN** their scroll position, form input and current view are kept

### Requirement: Accessible controls
The system SHALL meet WCAG 2.2 AA for its screens: touch targets at least 44 by 44 CSS pixels on touch screens, text contrast at least 4.5:1, control boundaries and states at least 3:1, an accessible name for every control, and dialogs that close with Esc or the back gesture and return focus to where they were opened.

#### Scenario: Tap target on a phone
- **WHEN** a singer views any button or tappable row on a phone
- **THEN** its tappable area is at least 44 by 44 CSS pixels

#### Scenario: Closing a sheet
- **WHEN** a singer opens the claim sheet and presses the back gesture or Esc
- **THEN** the sheet closes without claiming and focus returns to the part they tapped

#### Scenario: Reduced motion
- **WHEN** a user's device asks for reduced motion
- **THEN** sheets, dialogs and live item changes appear without sliding or fading animations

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
