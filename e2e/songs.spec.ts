import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { GUEST_SESSION_TOKEN, TEST_EVENT, TEST_SESSION_TOKEN, TEST_SONGS } from "./fixtures";

// Songs in a browser: a singer suggests a new song with their own part, the
// organizer rejects without feedback (refused), then accepts, and the singer
// claims a part through the sheet. Runs once, on desktop.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Flow test runs on desktop only");
});

const E = `/events/${TEST_EVENT.id}`;

async function signInAs(page: Page, token: string, baseURL: string) {
  await page.context().addCookies([{ name: "authjs.session-token", value: token, url: baseURL }]);
}

test("a singer suggests a song, the organizer reviews it, and singers claim parts", async ({
  browser,
  baseURL,
}) => {
  const title = `Duel ${Date.now()}`;
  // Axe needs pages from an explicit context.
  const guest = await (await browser.newContext()).newPage();
  await signInAs(guest, GUEST_SESSION_TOKEN, baseURL!);
  await guest.goto(`${E}/songs`);
  await guest.getByRole("link", { name: "Suggest a song" }).click();
  await guest.getByRole("searchbox", { name: "Song title or show" }).fill(title);
  await guest.getByRole("button", { name: "Search" }).click();
  await expect(guest.getByText("Not in the song library yet")).toBeVisible();
  await guest.getByRole("link", { name: `Add “${title}” as a new song` }).click();
  await expect(guest.getByLabel("Title", { exact: true })).toHaveValue(title);
  await guest.getByLabel("Part 1 name").fill("Hero");
  await guest.getByLabel("Part 2 name").fill("Villain");
  await guest.getByRole("button", { name: "Mine" }).first().click();
  await guest.getByRole("button", { name: "Send suggestion" }).click();
  await guest.waitForURL(/\/songs\/[\w-]+$/);
  await expect(guest.getByText("Waiting for review.")).toBeVisible();
  const songPath = new URL(guest.url()).pathname;

  const admin = await (await browser.newContext()).newPage();
  await signInAs(admin, TEST_SESSION_TOKEN, baseURL!);
  await admin.goto(`${E}/admin/songs`);
  await admin.getByRole("button", { name: `Reject ${title}…` }).click();
  await admin.getByRole("button", { name: "Reject with feedback" }).click();
  await expect(admin.getByRole("alert").filter({ hasText: "Say why" })).toBeVisible();
  await admin.getByRole("button", { name: "Cancel", exact: true }).click();
  await admin.getByRole("button", { name: `Accept ${title}` }).click();
  await expect(admin.getByRole("link", { name: title }).first()).toBeVisible();
  await expect(admin.getByRole("button", { name: `Accept ${title}` })).toBeHidden();

  // The suggester's own part (Hero) was claimed with the suggestion.
  await guest.goto(songPath);
  await expect(guest.getByRole("button", { name: /Change.*Hero/ })).toBeVisible();
  await guest.getByRole("button", { name: /Sing it.*Villain/ }).click();
  const sheet = guest.getByRole("dialog", { name: "Sing Villain?" });
  await expect(sheet).toBeVisible();
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const scan = await new AxeBuilder({ page: guest })
    .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
    .analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
  await sheet.getByRole("button", { name: "I can cover it if needed" }).click();
  await expect(sheet).toBeHidden();
  await expect(guest.getByText("You (can cover)")).toBeVisible();
  await expect(guest.getByText("You", { exact: true })).toBeVisible();

  await admin.goto(`${E}/songs/${new URL(guest.url()).pathname.split("/").pop()}`);
  await expect(admin.getByText("Dan Cohen (can cover)")).toBeVisible();
  await admin.getByRole("button", { name: /Sing it.*Hero/ }).click();
  await admin
    .getByRole("dialog", { name: "Sing Hero?" })
    .getByRole("button", { name: "I want to sing it" })
    .click();
  await admin.goto(`${E}/songs?view=mine`);
  await expect(admin.getByRole("link", { name: new RegExp(title) })).toContainText("Hero");
});

test("a rejected suggestion shows the organizer's feedback to the singer", async ({
  page,
  baseURL,
}) => {
  await signInAs(page, GUEST_SESSION_TOKEN, baseURL!);
  await page.goto(`${E}/songs?view=mine`);
  await expect(
    page.getByRole("link", { name: new RegExp(TEST_SONGS.rejected.title) }),
  ).toContainText("it's a solo");
});

test("the song materials page adds a link and lists what's missing", async ({ page, baseURL }) => {
  await signInAs(page, GUEST_SESSION_TOKEN, baseURL!);
  await page.goto(`/songs/${TEST_SONGS.waiting.id}`);
  await expect(page.getByText(/Still missing: lyrics, a recording/)).toBeVisible();
  await expect(page.getByText("File uploads aren't set up yet")).toBeVisible();
  await page.getByLabel("What is it").selectOption("track");
  await page.getByLabel("For").first().selectOption({ label: "Jekyll" });
  await page.getByRole("textbox", { name: "Link" }).fill("not a link");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.getByText("Paste a full link")).toBeVisible();
  await page.getByRole("textbox", { name: "Link" }).fill("https://example.com/jekyll-track.mp3");
  await page.getByRole("button", { name: "Add link" }).click();
  await expect(page.getByRole("link", { name: /Rehearsal track/ })).toBeVisible();
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("link", { name: /Rehearsal track/ })).toBeHidden();
});
