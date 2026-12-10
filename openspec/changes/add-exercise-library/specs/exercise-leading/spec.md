# Spec Delta

## Purpose

Lets the organizer plan the warmup segment and lets singers sign up to lead exercises in it.

## ADDED Requirements

### Requirement: Plan the warmup segment
The system SHALL let the admin add, remove and reorder exercises in an event's warmup segment, with the organizer as default leader.

#### Scenario: Admin adds an exercise
- **WHEN** the admin adds an exercise to the warmup segment
- **THEN** it appears at the end of the segment led by the organizer

### Requirement: Sign up to lead
The system SHALL let attendees offer to lead an exercise while the event is open for suggestions, and the admin SHALL approve or decline each offer.

#### Scenario: Singer offers to lead
- **WHEN** an attendee offers to lead a loop exercise
- **THEN** the admin sees the offer and, on approval, the exercise is added with that attendee as leader

### Requirement: Leader owns the sign-up
The system SHALL let only the leader and the admin change or withdraw a leader sign-up.

#### Scenario: Leader withdraws
- **WHEN** the leader withdraws their sign-up
- **THEN** the exercise reverts to being led by the organizer, or is removed if the admin chooses

### Requirement: Overrun warning
The system SHALL warn the admin when the intended durations of the planned exercises exceed the warmup segment duration.

#### Scenario: Too many exercises
- **WHEN** planned exercises total 55 minutes in a 45-minute segment
- **THEN** the admin sees a 10-minute overrun warning
