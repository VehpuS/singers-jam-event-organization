# Spec Delta

## Purpose

Tells each singer, inside the app, about events that affect them, without email.

## ADDED Requirements

### Requirement: Inbox
The system SHALL keep an in-app inbox per user with unread counts.

#### Scenario: Unread badge
- **WHEN** a user has two unread notifications
- **THEN** the app shows an unread count of 2

### Requirement: Notification triggers
The system SHALL notify the affected user when their suggestion is accepted or rejected (with feedback), when the playlist is locked, when their performance application is decided, when they receive a request to reveal their surprise act, and before the lock deadline.

#### Scenario: Rejected suggestion
- **WHEN** the admin rejects a singer's suggestion with feedback
- **THEN** that singer's inbox shows the rejection and the feedback

### Requirement: No email
The system MUST NOT send email to users.

#### Scenario: Playlist locked
- **WHEN** the playlist is locked
- **THEN** attendees are notified in the app (and by push if opted in) and no email is sent
