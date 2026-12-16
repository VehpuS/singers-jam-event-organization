/** Event form fields and defaults, safe to import in client components. */

export const DURATION_FIELDS = [
  "setupMinutes",
  "warmupMinutes",
  "performanceMinutes",
  "breakMinutes",
  "jamMinutes",
] as const;
export const DEADLINE_FIELDS = [
  "lockDaysBefore",
  "applicationsDaysBefore",
  "revealDaysBefore",
] as const;

/** Defaults for a new event. The parts add up to exactly the start-to-end window. */
export const EVENT_DEFAULTS = {
  startTime: "19:00",
  endTime: "22:15",
  setupMinutes: 15,
  warmupMinutes: 45,
  performanceMinutes: 30,
  breakMinutes: 15,
  jamMinutes: 90,
  lockDaysBefore: 7,
  applicationsDaysBefore: 7,
  revealDaysBefore: 2,
} as const;
