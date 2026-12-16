/**
 * Event dates and deadlines. An event's date and times are wall-clock values
 * in its own time zone; deadlines are whole days before the start, at the
 * start's time of day, so moving the date moves every deadline with it.
 */

export interface EventWhen {
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM */
  startTime: string;
  endTime: string;
  /** IANA time zone, e.g. Europe/London */
  timeZone: string;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

export function isTime(value: string): boolean {
  return TIME.test(value);
}

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value.length > 0;
  } catch {
    return false;
  }
}

/** Minutes since midnight for HH:MM. */
export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Adds days to a YYYY-MM-DD date. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The offset of `timeZone` from UTC, in minutes, at the instant `at`. */
function offsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** The instant of a wall-clock date and time in a time zone. */
export function zonedInstant(date: string, time: string, timeZone: string): Date {
  const naive = Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
    Math.floor(minutesOf(time) / 60),
    minutesOf(time) % 60,
  );
  // Two passes settle the offset across daylight-saving changes.
  let instant = naive - offsetMinutes(new Date(naive), timeZone) * 60000;
  instant = naive - offsetMinutes(new Date(instant), timeZone) * 60000;
  return new Date(instant);
}

export function startsAt(e: EventWhen): Date {
  return zonedInstant(e.date, e.startTime, e.timeZone);
}

/** End of the event; an end time earlier than the start means it ends after midnight. */
export function endsAt(e: EventWhen): Date {
  const endDate = minutesOf(e.endTime) <= minutesOf(e.startTime) ? addDays(e.date, 1) : e.date;
  return zonedInstant(endDate, e.endTime, e.timeZone);
}

/** Length of the event window in minutes. */
export function windowMinutes(e: Pick<EventWhen, "startTime" | "endTime">): number {
  const diff = minutesOf(e.endTime) - minutesOf(e.startTime);
  return diff > 0 ? diff : diff + 24 * 60;
}

/** A deadline `daysBefore` days before the start, at the start's time of day. */
export function deadline(e: EventWhen, daysBefore: number): Date {
  return zonedInstant(addDays(e.date, -daysBefore), e.startTime, e.timeZone);
}

export interface Deadlines {
  /** Song suggestions close and the playlist locks. */
  lock: Date;
  performanceApplications: Date;
  /** Last day the admin can ask surprise performers to reveal their act. */
  revealRequests: Date;
}

export function deadlinesOf(
  e: EventWhen & {
    lockDaysBefore: number;
    applicationsDaysBefore: number;
    revealDaysBefore: number;
  },
): Deadlines {
  return {
    lock: deadline(e, e.lockDaysBefore),
    performanceApplications: deadline(e, e.applicationsDaysBefore),
    revealRequests: deadline(e, e.revealDaysBefore),
  };
}

/** "Thu 18 Feb" in the event's time zone. */
export function formatDay(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(at);
}

/** "Thu 18 Feb 2027" for an event date (no time zone conversion needed). */
export function formatDate(date: string): string {
  const at = new Date(`${date}T00:00:00Z`);
  return `${formatDay(at, "UTC")} ${date.slice(0, 4)}`;
}

export interface Segments {
  setupMinutes: number;
  warmupMinutes: number;
  performanceMinutes: number;
  breakMinutes: number;
  jamMinutes: number;
}

/** Planned minutes against the event window; `over` is positive when the plan doesn't fit. */
export function timePlan(e: Segments & Pick<EventWhen, "startTime" | "endTime">) {
  const planned =
    e.setupMinutes + e.warmupMinutes + e.performanceMinutes + e.breakMinutes + e.jamMinutes;
  const available = windowMinutes(e);
  return { planned, available, over: planned - available };
}
