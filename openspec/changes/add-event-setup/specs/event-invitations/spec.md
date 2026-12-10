# Spec Delta

## Purpose

Lets invited singers join an event through a private link, RSVP, and optionally share when they will arrive and leave.

## ADDED Requirements

### Requirement: Invite-only access
The system SHALL make an event reachable only through its invite link, and SHALL add a signed-in user who opens the link as an attendee.

#### Scenario: Singer joins by link
- **WHEN** a signed-in singer opens a valid invite link
- **THEN** they are added as an attendee and see the event

#### Scenario: No link
- **WHEN** a signed-in user who is not an attendee tries to open the event page directly
- **THEN** access is refused

### Requirement: Regenerate invite link
The system SHALL let the admin regenerate the invite link, after which the old link SHALL stop working.

#### Scenario: Old link revoked
- **WHEN** the admin regenerates the invite link and someone opens the old link
- **THEN** they are not added to the event

### Requirement: RSVP
The system SHALL let attendees answer yes, maybe or no, and SHALL show the admin the count of each answer.

#### Scenario: Singer RSVPs
- **WHEN** an attendee answers yes
- **THEN** the admin's attendee list shows them as coming

### Requirement: Optional availability window
The system SHALL let attendees optionally give an arrival time and a leave time, visible in full only to the admin; other attendees SHALL see only "whole jam" or "leaves early" or "arrives late".

#### Scenario: Singer leaves early
- **WHEN** an attendee sets a leave time before the end of the jam
- **THEN** the admin sees the exact time and other singers see "leaves early"

#### Scenario: No times given
- **WHEN** an attendee gives no arrival or leave time
- **THEN** they are treated as present for the whole event
