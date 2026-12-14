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
  "waiveDaysBefore",
] as const;

export const EVENT_DEFAULTS = {
  startTime: "19:00",
  endTime: "22:00",
  setupMinutes: 15,
  warmupMinutes: 45,
  performanceMinutes: 30,
  breakMinutes: 15,
  jamMinutes: 90,
  lockDaysBefore: 7,
  applicationsDaysBefore: 7,
  waiveDaysBefore: 2,
} as const;
