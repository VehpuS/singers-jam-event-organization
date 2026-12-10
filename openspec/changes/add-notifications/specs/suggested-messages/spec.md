# Spec Delta

## Purpose

Gives the organizer ready-to-send messages for the group at key moments, while leaving every send to the organizer.

## ADDED Requirements

### Requirement: Generate drafts at key moments
The system SHALL create message drafts for the admin when suggestions are about to close, when the playlist is locked, and when a part on a picked song is still open.

#### Scenario: Open part
- **WHEN** the Soprano part on a picked song has no claimant 5 days before the event
- **THEN** the admin sees a draft saying the Soprano part on that song is still open

### Requirement: Admin sends
The system SHALL let the admin edit, copy or send each draft, and MUST NOT send any draft without the admin's action.

#### Scenario: Copy to group chat
- **WHEN** the admin taps copy on a draft
- **THEN** its text is on the clipboard and the draft is marked used

#### Scenario: No action
- **WHEN** the admin never acts on a draft
- **THEN** nothing is sent
