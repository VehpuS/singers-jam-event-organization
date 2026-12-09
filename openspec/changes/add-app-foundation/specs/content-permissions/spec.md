# Spec Delta

## Purpose

Defines who may create, edit, revert and withdraw each kind of content: shared wiki-style content versus content owned by one person.

## ADDED Requirements

### Requirement: Wiki-style shared content
The system SHALL let any signed-in user create and edit songs, parts, materials and library exercises, and SHALL record who made each edit and when.

#### Scenario: Singer edits a song's details
- **WHEN** a signed-in singer corrects the composer of a song they did not create
- **THEN** the change is saved and the edit history shows their name and the time

### Requirement: Admin revert
The system SHALL let the event admin revert any wiki-style edit to an earlier version.

#### Scenario: Admin reverts a bad edit
- **WHEN** the admin reverts a song to an earlier version
- **THEN** the song shows the earlier values and the revert is recorded in its history

### Requirement: Person-owned content
The system SHALL treat exercise leader sign-ups and performance applications as owned by the person who made them; only the owner and the admin SHALL change or withdraw them.

#### Scenario: Another singer tries to edit an application
- **WHEN** a singer who is not a performer on an application tries to edit it
- **THEN** the change is refused

#### Scenario: Owner withdraws
- **WHEN** the owner withdraws their performance application
- **THEN** it is removed from the event

### Requirement: Server-side enforcement
The system MUST enforce every permission rule on the server, regardless of what the client shows.

#### Scenario: Crafted request
- **WHEN** a request to change owned content arrives from a user who is neither owner nor admin
- **THEN** the server rejects it and nothing changes
