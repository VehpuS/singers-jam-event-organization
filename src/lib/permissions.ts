/**
 * The content permission rules from the content-permissions spec, in one place.
 * Every server action and route handler that changes content must call these;
 * the client only hides controls.
 */

/** The signed-in person making a request, and whether they administer the event in question. */
export interface Actor {
  userId: string;
  isAdmin: boolean;
}

export class PermissionError extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message);
    this.name = "PermissionError";
  }
}

/** Songs, parts, materials and library exercises: any signed-in user may create and edit. */
export function canEditShared(actor: Actor | null): actor is Actor {
  return actor !== null;
}

/** Exercise sign-ups and performance applications: only an owner or the admin. */
export function canChangeOwned(actor: Actor | null, ownerIds: readonly string[]): boolean {
  return actor !== null && (actor.isAdmin || ownerIds.includes(actor.userId));
}

/** Reverting shared content to an earlier version: only the admin. */
export function canRevert(actor: Actor | null): boolean {
  return actor?.isAdmin === true;
}

/** Admin pages and actions. */
export function canAdminister(actor: Actor | null): boolean {
  return actor?.isAdmin === true;
}

export function assertCanEditShared(actor: Actor | null): asserts actor is Actor {
  if (!canEditShared(actor)) throw new PermissionError("Sign in to edit.");
}

export function assertCanChangeOwned(
  actor: Actor | null,
  ownerIds: readonly string[],
): asserts actor is Actor {
  if (!canChangeOwned(actor, ownerIds)) {
    throw new PermissionError("Only the people who made this, or the admin, can change it.");
  }
}

export function assertCanRevert(actor: Actor | null): asserts actor is Actor {
  if (!canRevert(actor)) throw new PermissionError("Only the admin can revert edits.");
}

export function assertCanAdminister(actor: Actor | null): asserts actor is Actor {
  if (!canAdminister(actor)) throw new PermissionError("Only the event admin can do that.");
}
