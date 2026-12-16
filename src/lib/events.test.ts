import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/types";
import { deleteAccount } from "./users";
import { createTestDb, createUser } from "@/test/db";
import {
  availabilityLabel,
  changeStatus,
  checkTimes,
  createEvent,
  EVENT_DEFAULTS,
  getEventView,
  joinByInvite,
  listAttendees,
  listMyEvents,
  parseEventValues,
  regenerateInvite,
  removeAttendee,
  setRsvp,
  setTimes,
  StatusError,
  updateEvent,
  type EventValues,
} from "./events";
import { PermissionError } from "./permissions";

const form = {
  ...EVENT_DEFAULTS,
  title: "Characters in Conflict",
  date: "2027-02-14",
  startTime: "19:00",
  endTime: "22:00",
  timeZone: "Europe/London",
  venue: "Dana's place",
  themeTitle: "Characters in conflict",
  themeDescription: "Duets where characters want opposite things.",
};
const values = (parseEventValues(form) as { values: EventValues }).values;
const beforeLock = new Date("2027-01-01T12:00:00Z");

describe("event form", () => {
  it("accepts a complete event with the default durations", () => {
    expect(values).toMatchObject({ warmupMinutes: 45, performanceMinutes: 30, jamMinutes: 90 });
  });

  it("names each problem", () => {
    const result = parseEventValues({ ...form, title: " ", date: "2027-02-30", jamMinutes: "-5" });
    expect(result).toEqual({
      errors: {
        title: "Give the event a title.",
        date: "Pick a date.",
        jamMinutes: "Enter a whole number from 0 to 600.",
      },
    });
  });
});

describe("events", () => {
  let db: Db;
  let dana: string;
  let noa: string;
  let eventId: string;
  let token: string;

  beforeEach(async () => {
    ({ db } = await createTestDb());
    dana = (await createUser(db, "Dana")).id;
    noa = (await createUser(db, "Noa")).id;
    const event = await createEvent(db, dana, values);
    eventId = event.id;
    token = event.inviteToken;
  });

  it("creates a draft with the creator as admin", async () => {
    const view = await getEventView(db, eventId, dana, beforeLock);
    expect(view).toMatchObject({ status: "draft", isAdmin: true });
  });

  it("hides a draft from invitees, then lets them join once published", async () => {
    expect(await joinByInvite(db, noa, token)).toEqual({ status: "not-open", eventId });
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    expect(await joinByInvite(db, noa, token)).toEqual({ status: "joined", eventId });
    expect(await joinByInvite(db, noa, token)).toEqual({ status: "already", eventId });
    expect(await getEventView(db, eventId, noa, beforeLock)).toMatchObject({
      status: "open",
      isAdmin: false,
    });
    expect((await listMyEvents(db, noa, beforeLock)).map((e) => e.event.id)).toEqual([eventId]);
  });

  it("refuses anyone who didn't join through the link", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    expect(await getEventView(db, eventId, noa, beforeLock)).toBeNull();
    expect(await listMyEvents(db, noa)).toEqual([]);
  });

  it("stops an old link working after the admin regenerates it", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    const fresh = await regenerateInvite(db, dana, eventId);
    expect(fresh).not.toBe(token);
    expect(await joinByInvite(db, noa, token)).toEqual({ status: "invalid" });
    expect(await getEventView(db, eventId, noa)).toBeNull();
    expect(await joinByInvite(db, noa, fresh)).toMatchObject({ status: "joined" });
  });

  it("keeps admin actions to the admin", async () => {
    await expect(changeStatus(db, noa, eventId, "publish")).rejects.toThrow(PermissionError);
    await expect(regenerateInvite(db, noa, eventId)).rejects.toThrow(PermissionError);
    await expect(updateEvent(db, noa, eventId, values)).rejects.toThrow(PermissionError);
    await expect(listAttendees(db, noa, eventId)).rejects.toThrow(PermissionError);
  });

  it("blocks publishing without a theme", async () => {
    await updateEvent(db, dana, eventId, { ...values, themeTitle: "" });
    await expect(changeStatus(db, dana, eventId, "publish")).rejects.toThrow(/theme/);
  });

  it("locks when the deadline passes and refuses an action that no longer fits", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    const afterLock = new Date("2027-02-08T12:00:00Z");
    expect((await getEventView(db, eventId, dana, afterLock))!.status).toBe("locked");
    await expect(changeStatus(db, dana, eventId, "lock", afterLock)).rejects.toThrow(StatusError);
    expect(await changeStatus(db, dana, eventId, "start", afterLock)).toBe("live");
    expect(await changeStatus(db, dana, eventId, "end", afterLock)).toBe("done");
  });

  it("moves the lock deadline with the date", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    const feb10 = new Date("2027-02-10T12:00:00Z");
    expect((await getEventView(db, eventId, dana, feb10))!.status).toBe("locked");
    await updateEvent(db, dana, eventId, { ...values, date: "2027-02-21" });
    expect((await getEventView(db, eventId, dana, feb10))!.status).toBe("open");
  });

  it("counts RSVPs for the admin and shows exact times only to the admin", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    await joinByInvite(db, noa, token);
    await setRsvp(db, noa, eventId, "maybe");
    await setTimes(db, noa, eventId, null, "21:15");
    const { rows, counts } = await listAttendees(db, dana, eventId);
    expect(counts).toEqual({ yes: 1, maybe: 1, no: 0, none: 0 });
    expect(rows.find((r) => r.userId === noa)).toMatchObject({ leaveAt: "21:15", arriveAt: null });
    expect(availabilityLabel({ arriveAt: null, leaveAt: "21:15" })).toBe("Leaves early");
    expect(availabilityLabel({ arriveAt: null, leaveAt: null })).toBe("Whole evening");
  });

  it("treats the event's own start and end as no time given", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    await joinByInvite(db, noa, token);
    await setTimes(db, noa, eventId, "19:00", "22:00");
    const view = await getEventView(db, eventId, noa);
    expect(view!.attendee).toMatchObject({ arriveAt: null, leaveAt: null });
  });

  it("checks times against the event window", () => {
    const e = { startTime: "19:00", endTime: "22:00" };
    expect(checkTimes(e, "18:00", null)).toMatch(/between/);
    expect(checkTimes(e, "21:00", "20:00")).toMatch(/after/);
    expect(checkTimes(e, "19:30", "21:15")).toBeNull();
    expect(checkTimes({ startTime: "21:00", endTime: "01:00" }, null, "00:30")).toBeNull();
  });

  it("lets the admin remove an attendee, who then loses access", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    await joinByInvite(db, noa, token);
    await removeAttendee(db, dana, eventId, noa);
    expect(await getEventView(db, eventId, noa)).toBeNull();
    await expect(removeAttendee(db, dana, eventId, dana)).rejects.toThrow(StatusError);
  });

  it("deletes a singer's RSVP and times with their account", async () => {
    await changeStatus(db, dana, eventId, "publish", beforeLock);
    await joinByInvite(db, noa, token);
    await deleteAccount(db, noa);
    const { rows } = await listAttendees(db, dana, eventId);
    expect(rows.map((r) => r.userId)).toEqual([dana]);
  });
});
