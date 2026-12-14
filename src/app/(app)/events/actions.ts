"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import type { Rsvp } from "@/db/schema";
import type { AdminAction } from "@/lib/event-status";
import {
  changeStatus,
  createEvent,
  parseEventValues,
  regenerateInvite,
  removeAttendee,
  setRsvp,
  setTimes,
  StatusError,
  updateEvent,
  type FieldErrors,
} from "@/lib/events";
import { PermissionError } from "@/lib/permissions";
import { getCurrentUser } from "@/lib/session";

export interface EventFormState {
  errors?: FieldErrors;
  error?: string;
  saved?: boolean;
  /** What the user typed, so a failed save keeps it. */
  input?: Record<string, string>;
}

export interface ActionState {
  error?: string;
  done?: boolean;
}

/** Turns expected failures into a message for the form; rethrows anything else. */
function messageOf(e: unknown): string {
  if (e instanceof PermissionError || e instanceof StatusError) return e.message;
  throw e;
}

const inputOf = (form: FormData) =>
  Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));

export async function createEventAction(
  _prev: EventFormState,
  form: FormData,
): Promise<EventFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to create an event.", input: inputOf(form) };
  const parsed = parseEventValues(inputOf(form));
  if ("errors" in parsed) return { errors: parsed.errors, input: inputOf(form) };
  const event = await createEvent(getDb(), user.id, parsed.values);
  redirect(`/events/${event.id}/admin`);
}

export async function updateEventAction(
  eventId: string,
  _prev: EventFormState,
  form: FormData,
): Promise<EventFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to save.", input: inputOf(form) };
  const parsed = parseEventValues(inputOf(form));
  if ("errors" in parsed) return { errors: parsed.errors, input: inputOf(form) };
  try {
    await updateEvent(getDb(), user.id, eventId, parsed.values);
  } catch (e) {
    return { error: messageOf(e), input: inputOf(form) };
  }
  revalidatePath(`/events/${eventId}`, "layout");
  return { saved: true, input: inputOf(form) };
}

export async function statusAction(
  eventId: string,
  _prev: ActionState,
  form: FormData,
): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  try {
    await changeStatus(getDb(), user.id, eventId, String(form.get("action")) as AdminAction);
  } catch (e) {
    return { error: messageOf(e) };
  }
  revalidatePath(`/events/${eventId}`, "layout");
  return { done: true };
}

export async function regenerateInviteAction(eventId: string): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again." };
  try {
    await regenerateInvite(getDb(), user.id, eventId);
  } catch (e) {
    return { error: messageOf(e) };
  }
  revalidatePath(`/events/${eventId}/admin`);
  return { done: true };
}

export async function removeAttendeeAction(eventId: string, targetId: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await removeAttendee(getDb(), user.id, eventId, targetId);
  revalidatePath(`/events/${eventId}/admin/attendees`);
}

export async function rsvpAction(eventId: string, form: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect(`/sign-in?callbackUrl=/events/${eventId}`);
  await setRsvp(getDb(), user.id, eventId, String(form.get("rsvp")) as Rsvp);
  revalidatePath(`/events/${eventId}`);
}

export async function timesAction(
  eventId: string,
  _prev: ActionState & { input?: Record<string, string> },
  form: FormData,
): Promise<ActionState & { input?: Record<string, string> }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to save." };
  const whole = form.get("whole") === "on";
  const arrive = whole ? null : String(form.get("arriveAt") || "") || null;
  const leave = whole ? null : String(form.get("leaveAt") || "") || null;
  try {
    await setTimes(getDb(), user.id, eventId, arrive, leave);
  } catch (e) {
    return { error: messageOf(e), input: inputOf(form) };
  }
  revalidatePath(`/events/${eventId}`);
  redirect(`/events/${eventId}`);
}
