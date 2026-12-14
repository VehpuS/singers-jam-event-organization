/**
 * The app's four modes and which one a person sees. Event statuses come from
 * add-event-setup; they're listed here so the shell can route by them.
 */
export type EventStatus = "draft" | "open" | "locked" | "live" | "done";

export type Mode = "admin" | "participant" | "facilitation" | "live";

/** The view a singer gets when they open an event. */
export function participantMode(status: EventStatus): Exclude<Mode, "admin" | "facilitation"> {
  return status === "live" ? "live" : "participant";
}

/** Modes a person can switch to for one event. Only the admin gets admin and the shared screen. */
export function availableModes(isAdmin: boolean, status: EventStatus): Mode[] {
  const own = participantMode(status);
  if (!isAdmin) return status === "draft" ? [] : [own];
  return [
    "admin",
    own,
    ...(status === "live" || status === "locked" ? (["facilitation"] as const) : []),
  ];
}
