import { randomBytes } from "node:crypto";
import { and, asc, eq, or, sql } from "drizzle-orm";
import { attendees, events, users, type Attendee, type Event, type Rsvp } from "@/db/schema";
import type { Db } from "@/db/types";
import { deadlinesOf, isDate, isTime, isTimeZone, minutesOf, windowMinutes } from "./event-time";
import { effectiveStatus, nextStatus, singerCan, type AdminAction } from "./event-status";
import type { EventStatus } from "./modes";
import { assertCanAdminister, PermissionError, type Actor } from "./permissions";

// ---------- Form values ----------

import { DEADLINE_FIELDS, DURATION_FIELDS, EVENT_DEFAULTS } from "./event-fields";

export { DEADLINE_FIELDS, DURATION_FIELDS, EVENT_DEFAULTS };

export interface EventValues {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  venue: string;
  themeTitle: string;
  themeDescription: string;
  setupMinutes: number;
  warmupMinutes: number;
  performanceMinutes: number;
  breakMinutes: number;
  jamMinutes: number;
  lockDaysBefore: number;
  applicationsDaysBefore: number;
  revealDaysBefore: number;
}

export type FieldErrors = Partial<Record<keyof EventValues, string>>;

const LIMITS = { title: 120, venue: 200, themeTitle: 120, themeDescription: 2000 };

/** Checks an event form. Returns clean values, or a message per field. */
export function parseEventValues(
  input: Record<string, unknown>,
): { values: EventValues } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (key: keyof typeof LIMITS) => {
    const v = String(input[key] ?? "").trim();
    if (v.length > LIMITS[key]) errors[key] = `Keep it under ${LIMITS[key]} characters.`;
    return v;
  };
  const int = (key: keyof EventValues, max: number) => {
    const raw = String(input[key] ?? "").trim();
    const n = Number(raw);
    if (raw === "" || !Number.isInteger(n) || n < 0 || n > max) {
      errors[key] = `Enter a whole number from 0 to ${max}.`;
      return 0;
    }
    return n;
  };

  const title = text("title");
  if (!title) errors.title = "Give the event a title.";
  const date = String(input.date ?? "").trim();
  if (!isDate(date)) errors.date = "Pick a date.";
  const startTime = String(input.startTime ?? "").trim();
  if (!isTime(startTime)) errors.startTime = "Enter a start time.";
  const endTime = String(input.endTime ?? "").trim();
  if (!isTime(endTime)) errors.endTime = "Enter an end time.";
  else if (endTime === startTime) errors.endTime = "The end time must differ from the start.";
  const timeZone = String(input.timeZone ?? "").trim();
  if (!isTimeZone(timeZone)) errors.timeZone = "Unknown time zone.";

  const values: EventValues = {
    title,
    date,
    startTime,
    endTime,
    timeZone,
    venue: text("venue"),
    themeTitle: text("themeTitle"),
    themeDescription: text("themeDescription"),
    setupMinutes: int("setupMinutes", 600),
    warmupMinutes: int("warmupMinutes", 600),
    performanceMinutes: int("performanceMinutes", 600),
    breakMinutes: int("breakMinutes", 600),
    jamMinutes: int("jamMinutes", 600),
    lockDaysBefore: int("lockDaysBefore", 90),
    applicationsDaysBefore: int("applicationsDaysBefore", 90),
    revealDaysBefore: int("revealDaysBefore", 90),
  };
  return Object.keys(errors).length > 0 ? { errors } : { values };
}

/** What still blocks publishing, as one line, or null when it can be published. */
export function publishBlocker(e: Pick<Event, "themeTitle" | "venue">): string | null {
  const missing = [!e.themeTitle && "a theme", !e.venue && "a venue"].filter(Boolean);
  return missing.length ? `Add ${missing.join(" and ")} before publishing.` : null;
}

// ---------- Reading ----------

export function newInviteToken(): string {
  return randomBytes(12).toString("base64url");
}

export interface EventView {
  event: Event;
  status: EventStatus;
  isAdmin: boolean;
  attendee: Attendee | null;
  actor: Actor;
}

function withStatus(event: Event, now: Date) {
  return effectiveStatus(event.status, deadlinesOf(event).lock, now);
}

/**
 * An event as one user may see it, or null when they may not: only its admin
 * and its attendees see it, and only the admin sees a draft.
 */
export async function getEventView(
  db: Db,
  eventId: string,
  userId: string,
  now: Date = new Date(),
): Promise<EventView | null> {
  if (!/^[0-9a-f-]{36}$/i.test(eventId)) return null;
  const [row] = await db
    .select({ event: events, attendee: attendees })
    .from(events)
    .leftJoin(attendees, and(eq(attendees.eventId, events.id), eq(attendees.userId, userId)))
    .where(eq(events.id, eventId));
  if (!row) return null;
  const isAdmin = row.event.adminId === userId;
  if (!isAdmin && (!row.attendee || row.event.status === "draft")) return null;
  return {
    event: row.event,
    status: withStatus(row.event, now),
    isAdmin,
    attendee: row.attendee,
    actor: { userId, isAdmin },
  };
}

/** The admin's view of an event; refuses anyone else. */
export async function getAdminView(db: Db, eventId: string, userId: string, now = new Date()) {
  const view = await getEventView(db, eventId, userId, now);
  assertCanAdminister(view?.actor ?? null);
  return view!;
}

/** Events a user administers or attends (drafts only for their admin), soonest first. */
export async function listMyEvents(db: Db, userId: string, now = new Date()) {
  const rows = await db
    .select({ event: events })
    .from(events)
    .leftJoin(attendees, and(eq(attendees.eventId, events.id), eq(attendees.userId, userId)))
    .where(
      or(
        eq(events.adminId, userId),
        and(sql`${attendees.userId} is not null`, sql`${events.status} <> 'draft'`),
      ),
    )
    .orderBy(asc(events.date), asc(events.startTime));
  return rows.map(({ event }) => ({
    event,
    status: withStatus(event, now),
    isAdmin: event.adminId === userId,
  }));
}

// ---------- Admin ----------

/** Creates a draft event with the creator as admin (and attendee). */
export async function createEvent(db: Db, userId: string, values: EventValues): Promise<Event> {
  return db.transaction(async (tx) => {
    const [event] = await tx
      .insert(events)
      .values({ ...values, adminId: userId, inviteToken: newInviteToken() })
      .returning();
    await tx.insert(attendees).values({ eventId: event.id, userId, rsvp: "yes" });
    return event;
  });
}

export async function updateEvent(db: Db, userId: string, eventId: string, values: EventValues) {
  await getAdminView(db, eventId, userId);
  await db.update(events).set(values).where(eq(events.id, eventId));
}

export class StatusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StatusError";
  }
}

/** Publish, lock now, start the show or end it. */
export async function changeStatus(
  db: Db,
  userId: string,
  eventId: string,
  action: AdminAction,
  now = new Date(),
): Promise<EventStatus> {
  const view = await getAdminView(db, eventId, userId, now);
  const next = nextStatus(action, view.status);
  if (!next) throw new StatusError("That isn't possible at this stage of the event.");
  if (action === "publish") {
    const blocker = publishBlocker(view.event);
    if (blocker) throw new StatusError(blocker);
  }
  await db.update(events).set({ status: next }).where(eq(events.id, eventId));
  return next;
}

/** Replaces the invite link; the old one stops working. */
export async function regenerateInvite(db: Db, userId: string, eventId: string): Promise<string> {
  await getAdminView(db, eventId, userId);
  const token = newInviteToken();
  await db.update(events).set({ inviteToken: token }).where(eq(events.id, eventId));
  return token;
}

export interface AttendeeRow {
  userId: string;
  name: string | null;
  email: string;
  rsvp: Rsvp | null;
  arriveAt: string | null;
  leaveAt: string | null;
}

/** Attendees with exact times and emails; admin only. */
export async function listAttendees(db: Db, userId: string, eventId: string) {
  const view = await getAdminView(db, eventId, userId);
  const rows: AttendeeRow[] = await db
    .select({
      userId: attendees.userId,
      name: users.name,
      email: users.email,
      rsvp: attendees.rsvp,
      arriveAt: attendees.arriveAt,
      leaveAt: attendees.leaveAt,
    })
    .from(attendees)
    .innerJoin(users, eq(users.id, attendees.userId))
    .where(eq(attendees.eventId, eventId))
    .orderBy(asc(users.name));
  const counts = { yes: 0, maybe: 0, no: 0, none: 0 };
  for (const r of rows) counts[r.rsvp ?? "none"]++;
  return { view, rows, counts };
}

/** Removes someone from the event (for a leaked link). The admin can't remove themselves. */
export async function removeAttendee(db: Db, userId: string, eventId: string, targetId: string) {
  const view = await getAdminView(db, eventId, userId);
  if (targetId === view.event.adminId) throw new StatusError("The admin can't be removed.");
  await db
    .delete(attendees)
    .where(and(eq(attendees.eventId, eventId), eq(attendees.userId, targetId)));
}

// ---------- Singers ----------

export type JoinResult =
  | { status: "joined" | "already"; eventId: string }
  | { status: "invalid" }
  | { status: "not-open"; eventId: string };

/** Joins the event behind an invite link. Old (regenerated) links join nothing. */
export async function joinByInvite(db: Db, userId: string, token: string): Promise<JoinResult> {
  if (!/^[\w-]{8,64}$/.test(token)) return { status: "invalid" };
  const [event] = await db.select().from(events).where(eq(events.inviteToken, token));
  if (!event) return { status: "invalid" };
  if (event.adminId === userId) return { status: "already", eventId: event.id };
  if (event.status === "draft") return { status: "not-open", eventId: event.id };
  const inserted = await db
    .insert(attendees)
    .values({ eventId: event.id, userId })
    .onConflictDoNothing()
    .returning();
  return { status: inserted.length ? "joined" : "already", eventId: event.id };
}

async function requireAttendee(db: Db, userId: string, eventId: string) {
  const view = await getEventView(db, eventId, userId);
  if (!view?.attendee) throw new PermissionError("Join the event with its invite link first.");
  return view;
}

export async function setRsvp(db: Db, userId: string, eventId: string, rsvp: Rsvp) {
  if (!["yes", "maybe", "no"].includes(rsvp)) throw new StatusError("Choose yes, maybe or no.");
  const view = await requireAttendee(db, userId, eventId);
  if (!singerCan("rsvp", view.status)) throw new StatusError("RSVPs are closed for this event.");
  await db
    .update(attendees)
    .set({ rsvp })
    .where(and(eq(attendees.eventId, eventId), eq(attendees.userId, userId)));
}

/** Checks arrival and leave times against the event window. */
export function checkTimes(
  e: Pick<Event, "startTime" | "endTime">,
  arriveAt: string | null,
  leaveAt: string | null,
): string | null {
  const rel = (t: string) => {
    const d = minutesOf(t) - minutesOf(e.startTime);
    return d >= 0 ? d : d + 24 * 60;
  };
  const length = windowMinutes(e);
  for (const t of [arriveAt, leaveAt]) {
    if (t !== null && (!isTime(t) || rel(t) > length)) {
      return `Pick times between ${e.startTime} and ${e.endTime}.`;
    }
  }
  if (arriveAt && leaveAt && rel(leaveAt) <= rel(arriveAt)) {
    return "Your leave time must be after your arrival.";
  }
  return null;
}

/**
 * Saves a singer's optional times. A time equal to the event's start or end
 * is stored as "no time" (there for that part of the evening).
 */
export async function setTimes(
  db: Db,
  userId: string,
  eventId: string,
  arriveAt: string | null,
  leaveAt: string | null,
) {
  const view = await requireAttendee(db, userId, eventId);
  if (!singerCan("setTimes", view.status)) throw new StatusError("This event has ended.");
  const problem = checkTimes(view.event, arriveAt, leaveAt);
  if (problem) throw new StatusError(problem);
  await db
    .update(attendees)
    .set({
      arriveAt: arriveAt === view.event.startTime ? null : arriveAt,
      leaveAt: leaveAt === view.event.endTime ? null : leaveAt,
    })
    .where(and(eq(attendees.eventId, eventId), eq(attendees.userId, userId)));
}

/** What other singers see of someone's times; the admin sees the exact times. */
export function availabilityLabel(a: Pick<Attendee, "arriveAt" | "leaveAt">): string {
  if (a.arriveAt && a.leaveAt) return "Arrives late, leaves early";
  if (a.arriveAt) return "Arrives late";
  if (a.leaveAt) return "Leaves early";
  return "Whole evening";
}
