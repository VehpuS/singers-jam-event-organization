# Proposal

## Why

Singers need to hear about things that affect them (rejected suggestion, locked playlist, approved act, deadlines) without spam. The organizer already talks to the group on WhatsApp, so the app should hand them ready-to-send messages rather than send email.

## What Changes

- An in-app inbox, on by default, for events that affect a singer.
- Suggested messages: ready-to-send texts generated at key moments, which the admin reviews and copies or sends; nothing is sent automatically.
- Opt-in web push per category, asked only after a singer's first action (stretch goal for v1, otherwise v1.1).

Out of scope: email of any kind.

## Capabilities

### New Capabilities
- `in-app-notifications`: The in-app inbox and which events create notifications.
- `suggested-messages`: Admin-reviewed, ready-to-send messages for the group.
- `web-push`: Opt-in push notifications per category.

### Modified Capabilities
<!-- none -->

## Impact

- New tables: notification, message draft, push subscription.
- Service worker push handler; VAPID keys in environment.
- Touches events emitted by suggestions, playlist lock, performances and deadlines.
