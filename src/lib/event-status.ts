import type { EventStatus } from "./modes";

/**
 * The event lifecycle: draft → open → locked → live → done. The admin moves it
 * with publish, lock now, start show and end show. An open event also becomes
 * locked when its lock deadline passes; that is computed on read.
 */

export function effectiveStatus(
  stored: EventStatus,
  lockDeadline: Date,
  now: Date = new Date(),
): EventStatus {
  if (stored === "open" && now >= lockDeadline) return "locked";
  return stored;
}

export type AdminAction = "publish" | "lock" | "start" | "end";

const TRANSITIONS: Record<AdminAction, { from: EventStatus[]; to: EventStatus }> = {
  publish: { from: ["draft"], to: "open" },
  lock: { from: ["open"], to: "locked" },
  start: { from: ["open", "locked"], to: "live" },
  end: { from: ["live"], to: "done" },
};

/** The status after an admin action, or null when the action isn't allowed now. */
export function nextStatus(action: AdminAction, current: EventStatus): EventStatus | null {
  const t = TRANSITIONS[action];
  return t.from.includes(current) ? t.to : null;
}

export function availableActions(current: EventStatus): AdminAction[] {
  return (Object.keys(TRANSITIONS) as AdminAction[]).filter((a) => nextStatus(a, current));
}

/** Things singers do, and the statuses in which each is open. */
export type SingerAction =
  "view" | "rsvp" | "setTimes" | "suggestSong" | "claimPart" | "leadExercise" | "applyToPerform";

const OPEN_IN: Record<SingerAction, EventStatus[]> = {
  view: ["open", "locked", "live", "done"],
  rsvp: ["open", "locked"],
  setTimes: ["open", "locked", "live"],
  suggestSong: ["open"],
  claimPart: ["open"],
  leadExercise: ["open"],
  applyToPerform: ["open"],
};

export function singerCan(action: SingerAction, status: EventStatus): boolean {
  return OPEN_IN[action].includes(status);
}

export const STATUS_LABEL: Record<EventStatus, string> = {
  draft: "Draft",
  open: "Open for suggestions",
  locked: "Playlist locked",
  live: "Live now",
  done: "Done",
};
