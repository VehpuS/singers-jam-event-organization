/** A signed-in test singer: a user and a database session created by global-setup. */
export const TEST_SESSION_TOKEN = "e2e-session-token";
export const TEST_USER = { id: "e2e-user", name: "Noa Levi", email: "noa@example.com" };
/** A second singer, signed in with their own session, who joined the test event. */
export const GUEST_SESSION_TOKEN = "e2e-guest-session-token";
export const GUEST_USER = { id: "e2e-guest", name: "Dan Cohen", email: "dan@example.com" };
/** A published event that TEST_USER organizes and GUEST_USER attends. */
export const TEST_EVENT = {
  id: "00000000-0000-4000-8000-000000000001",
  inviteToken: "e2e-invite-token",
};

/** Songs in the test event: one accepted (with parts and a claim), one waiting, one rejected. */
export const TEST_SONGS = {
  accepted: { id: "00000000-0000-4000-8000-0000000000a1", title: "A Heart Full of Love" },
  waiting: { id: "00000000-0000-4000-8000-0000000000a2", title: "Confrontation" },
  rejected: { id: "00000000-0000-4000-8000-0000000000a3", title: "Defying Gravity" },
};
