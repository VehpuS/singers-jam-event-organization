import { describe, expect, it } from "vitest";
import {
  addDays,
  deadlinesOf,
  endsAt,
  formatDate,
  formatDay,
  isDate,
  isTime,
  timePlan,
  zonedInstant,
} from "./event-time";
import { EVENT_DEFAULTS } from "./event-fields";

const jam = {
  date: "2027-02-14",
  startTime: "19:00",
  endTime: "22:00",
  timeZone: "Asia/Jerusalem",
  lockDaysBefore: 7,
  applicationsDaysBefore: 7,
  revealDaysBefore: 2,
};

describe("dates and times", () => {
  it("validates dates and times", () => {
    expect(isDate("2027-02-14")).toBe(true);
    expect(isDate("2027-02-30")).toBe(false);
    expect(isTime("19:00")).toBe(true);
    expect(isTime("24:00")).toBe(false);
  });

  it("converts wall-clock time in the event's time zone", () => {
    expect(zonedInstant("2027-02-14", "19:00", "Asia/Jerusalem").toISOString()).toBe(
      "2027-02-14T17:00:00.000Z",
    );
    expect(zonedInstant("2027-07-01", "19:00", "Europe/London").toISOString()).toBe(
      "2027-07-01T18:00:00.000Z",
    );
  });

  it("handles daylight saving changes", () => {
    // London clocks go forward on 2027-03-28.
    expect(zonedInstant("2027-03-27", "19:00", "Europe/London").toISOString()).toBe(
      "2027-03-27T19:00:00.000Z",
    );
    expect(zonedInstant("2027-03-28", "19:00", "Europe/London").toISOString()).toBe(
      "2027-03-28T18:00:00.000Z",
    );
  });

  it("ends after midnight when the end time is earlier than the start", () => {
    expect(endsAt({ ...jam, startTime: "21:00", endTime: "01:00" }).toISOString()).toBe(
      "2027-02-14T23:00:00.000Z",
    );
  });
});

describe("deadlines", () => {
  it("locks the playlist 7 days before by default", () => {
    const d = deadlinesOf(jam);
    expect(formatDay(d.lock, jam.timeZone)).toBe("Sun 7 Feb");
    expect(formatDay(d.revealRequests, jam.timeZone)).toBe("Fri 12 Feb");
  });

  it("moves every deadline when the date moves", () => {
    const before = deadlinesOf(jam);
    const after = deadlinesOf({ ...jam, date: addDays(jam.date, 7) });
    const week = 7 * 24 * 3600 * 1000;
    expect(after.lock.getTime() - before.lock.getTime()).toBe(week);
    expect(after.performanceApplications.getTime() - before.performanceApplications.getTime()).toBe(
      week,
    );
    expect(after.revealRequests.getTime() - before.revealRequests.getTime()).toBe(week);
  });
});

describe("time plan", () => {
  it("flags a plan longer than the event", () => {
    const plan = timePlan({
      startTime: "19:00",
      endTime: "22:00",
      setupMinutes: 15,
      warmupMinutes: 45,
      performanceMinutes: 30,
      breakMinutes: 15,
      jamMinutes: 90,
    });
    expect(plan).toEqual({ planned: 195, available: 180, over: 15 });
  });

  it("fills the default window exactly with the default parts", () => {
    expect(timePlan(EVENT_DEFAULTS).over).toBe(0);
  });
});

describe("formatting", () => {
  it("formats event dates like the mocks", () => {
    expect(formatDate("2027-02-18")).toBe("Thu 18 Feb 2027");
  });
});
