import { expect, test, type Page } from "@playwright/test";
import { GUEST_SESSION_TOKEN, TEST_EVENT, TEST_SESSION_TOKEN } from "./fixtures";

// The event flow in a browser: create, publish, join by link, RSVP, times,
// and the admin's view of attendees. Runs once, on desktop.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Flow test runs on desktop only");
});

/** Types digits into a React Aria date or time field, starting at its first segment. */
async function typeSegments(page: Page, label: string, digits: string) {
  await page.getByRole("group", { name: label }).getByRole("spinbutton").first().click();
  await page.keyboard.type(digits);
}

async function signInAs(page: Page, token: string, baseURL: string) {
  await page.context().addCookies([{ name: "authjs.session-token", value: token, url: baseURL }]);
}

test("organizer creates and publishes an event; a singer joins, RSVPs and sets times", async ({
  browser,
  baseURL,
}) => {
  const admin = await browser.newPage();
  await signInAs(admin, TEST_SESSION_TOKEN, baseURL!);
  await admin.goto("/events/new");
  await admin.getByLabel("Title", { exact: true }).fill("Broadway Night");
  await typeSegments(admin, "Date", "10052030");
  await admin.getByRole("button", { name: "Create draft" }).click();
  await admin.waitForURL(/\/events\/[\w-]+\/admin$/);
  const eventPath = new URL(admin.url()).pathname.replace(/\/admin$/, "");

  // Publishing needs a theme and a venue.
  await admin.getByRole("button", { name: "Publish to invitees" }).click();
  await expect(admin.getByRole("alert").filter({ hasText: "Add a theme" })).toContainText(
    "Add a theme and a venue",
  );
  await admin.getByLabel("Venue").fill("Community hall");
  await admin.getByLabel("Theme title").fill("Showstoppers");
  await admin.getByRole("button", { name: "Save changes" }).click();
  await expect(admin.getByText("Saved.")).toBeVisible();
  await admin.getByRole("button", { name: "Publish to invitees" }).click();
  await expect(admin.getByText("Open for suggestions").first()).toBeVisible();
  const inviteUrl = await admin.getByRole("textbox", { name: "Invite link" }).inputValue();

  const guest = await browser.newPage();
  await signInAs(guest, GUEST_SESSION_TOKEN, baseURL!);
  await guest.goto(eventPath);
  await expect(guest.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await guest.goto(new URL(inviteUrl).pathname);
  await guest.waitForURL(`**${eventPath}`);
  await guest.getByRole("button", { name: "Maybe" }).click();
  await expect(guest.getByRole("button", { name: "Maybe" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await guest.getByRole("link", { name: /Your times/ }).click();
  await guest.getByLabel("I'm there the whole evening").uncheck();
  await typeSegments(guest, "I leave at", "2115");
  await guest.getByRole("button", { name: "Save" }).click();
  await guest.waitForURL(`**${eventPath}`);
  await expect(guest.getByRole("link", { name: /Your times/ })).toContainText("Leaves early");

  await admin.goto(`${eventPath}/admin/attendees`);
  await expect(admin.getByText("1 coming · 1 maybe")).toBeVisible();
  await expect(admin.getByRole("cell", { name: "19:00–21:15" })).toBeVisible();

  // Regenerating the link stops the old one working.
  await admin.goto(`${eventPath}/admin`);
  admin.once("dialog", (d) => d.accept());
  await admin.getByRole("button", { name: "Regenerate" }).click();
  await expect(admin.getByRole("textbox", { name: "Invite link" })).not.toHaveValue(inviteUrl);
  await guest.goto(new URL(inviteUrl).pathname);
  await expect(
    guest.getByRole("heading", { name: "This invite link no longer works" }),
  ).toBeVisible();
});

test("a singer can't open the event's admin pages", async ({ page, baseURL }) => {
  await signInAs(page, GUEST_SESSION_TOKEN, baseURL!);
  await page.goto(`/events/${TEST_EVENT.id}/admin`);
  await expect(page.getByRole("heading", { name: "Admins only" })).toBeVisible();
});
