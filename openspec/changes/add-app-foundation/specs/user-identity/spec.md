# Spec Delta

## Purpose

Lets singers and organizers sign in with Google while the app stores as little personal data as possible.

## ADDED Requirements

### Requirement: Google sign-in
The system SHALL let people sign in only with a Google account and SHALL create a user on first sign-in.

#### Scenario: First sign-in creates a user
- **WHEN** a person signs in with Google for the first time
- **THEN** a user is created with their Google id, display name, email and avatar

#### Scenario: Returning user
- **WHEN** a person who already has a user signs in with the same Google account
- **THEN** they are signed in to their existing user and no new user is created

### Requirement: Minimal profile data
The system SHALL store only the Google id, display name, email and avatar for each user, and SHALL let users change their display name.

#### Scenario: Change display name
- **WHEN** a signed-in user changes their display name
- **THEN** the new name is shown everywhere their name appears

#### Scenario: Email visibility
- **WHEN** a user who is not an event admin views another user's profile or contributions
- **THEN** that user's email is not shown

### Requirement: Account deletion
The system SHALL let users delete their account, removing their profile, part claims, availability and owned items, while keeping their wiki-style edits without attribution.

#### Scenario: User deletes account
- **WHEN** a user confirms account deletion
- **THEN** their profile, part claims, availability times, exercise sign-ups and performance applications are deleted
- **AND** songs, parts, materials and exercises they edited remain, with the edits shown as by a deleted user
