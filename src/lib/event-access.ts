import "server-only";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { getAdminView, getEventView } from "./events";
import { PermissionError } from "./permissions";
import { requireUser } from "./session";

/** The signed-in user's view of an event, or a 404 for anyone who may not see it. */
export async function loadEvent(eventId: string, path: string) {
  const user = await requireUser(path);
  const view = await getEventView(getDb(), eventId, user.id);
  if (!view) notFound();
  return { user, ...view };
}

/** The admin's view, or null for a signed-in non-admin (pages show AdminGuard's refusal). */
export async function loadAdminEvent(eventId: string, path: string) {
  const user = await requireUser(path);
  try {
    return { user, view: await getAdminView(getDb(), eventId, user.id) };
  } catch (e) {
    if (e instanceof PermissionError) return { user, view: null };
    throw e;
  }
}
