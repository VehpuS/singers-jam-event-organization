# Spec Delta

## Purpose

Lets singers apply to perform solo or in groups, optionally as a surprise, and lets the organizer review and schedule the acts.

## ADDED Requirements

### Requirement: Apply to perform
The system SHALL let attendees apply to perform with a title, style (acoustic, a cappella or playback), duration, one or more performers from the attendees, and a surprise flag, until applications close.

#### Scenario: Group application
- **WHEN** an attendee applies with two co-performers for a 4-minute a cappella act
- **THEN** the application is saved with all three as performers and status applied

#### Scenario: After applications close
- **WHEN** an attendee tries to apply after the applications deadline
- **THEN** the application is refused

### Requirement: Admin review and order
The system SHALL let the admin approve or decline applications and order approved acts within the performance segment, warning when their total duration exceeds the segment.

#### Scenario: Approve
- **WHEN** the admin approves an application
- **THEN** its performers are notified and the act appears in the performance segment

### Requirement: Performers own the application
The system SHALL let only the performers and the admin edit or withdraw an application.

#### Scenario: Performer withdraws
- **WHEN** a performer withdraws an approved act before the event is live
- **THEN** it is removed from the performance segment and the admin is notified

### Requirement: Surprise performances
The system SHALL show a surprise act's title and performers as "Surprise!" to everyone except the admin and its performers.

#### Scenario: Another singer views the run of show
- **WHEN** an attendee who is not a performer views a surprise act
- **THEN** they see "Surprise!" instead of its title and performers

### Requirement: Waive-surprise request
The system SHALL let the admin send a private request to a surprise act's performers to waive the surprise, and SHALL leave the decision to the performers.

#### Scenario: Performers decline
- **WHEN** the performers decline a waive request
- **THEN** the act stays a surprise and the admin sees the answer
