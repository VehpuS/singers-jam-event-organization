# Spec Delta

## Purpose

Keeps a shared library of warmups and exercises, including layered loop exercises, that any event can reuse.

## ADDED Requirements

### Requirement: Exercises
The system SHALL let signed-in users add exercises with a title, description, kind (warmup, technique or loop), intended duration and an optional reference video link.

#### Scenario: Add a warmup
- **WHEN** a singer adds a 5-minute lip-trill warmup with a video link
- **THEN** it appears in the library with its kind, duration and video

### Requirement: Loop exercise layers
The system SHALL let loop exercises have ordered layers, each with a short note.

#### Scenario: Build a loop exercise
- **WHEN** a user adds three layers to a loop exercise
- **THEN** the layers are shown in order with their notes

### Requirement: Reusable across events
The system SHALL let any event use any library exercise.

#### Scenario: Reuse
- **WHEN** the admin adds a library exercise to an event
- **THEN** the exercise appears in that event's warmup segment without being copied
