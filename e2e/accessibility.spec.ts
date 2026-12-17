import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { TEST_EVENT, TEST_SESSION_TOKEN, TEST_SONGS } from "./fixtures";

// The accessibility baseline (app-shell "Accessible controls"): every screen in
// light and dark passes an axe WCAG 2.2 AA scan, fits the width, and gives
// touch users 44px targets.

const E = `/events/${TEST_EVENT.id}`;
const SIGNED_IN = [
  "/",
  "/profile",
  "/profile/delete",
  "/events/new",
  E,
  `${E}/times`,
  `${E}/admin`,
  `${E}/admin/attendees`,
  `${E}/admin/songs`,
  `${E}/songs`,
  `${E}/songs?view=mine`,
  `${E}/songs?view=open`,
  `${E}/songs/${TEST_SONGS.accepted.id}`,
  `${E}/songs/${TEST_SONGS.waiting.id}`,
  `${E}/songs/suggest?q=love`,
  `${E}/songs/new?title=What%20Is%20This%20Feeling`,
  `/songs/${TEST_SONGS.accepted.id}?event=${TEST_EVENT.id}`,
  `/songs/${TEST_SONGS.accepted.id}/edit`,
  "/i/no-longer-valid-link",
];
const SIGNED_OUT = ["/sign-in", "/sign-in?error=AccessDenied", "/no-such-page"];

async function signIn(page: Page, baseURL: string) {
  await page
    .context()
    .addCookies([{ name: "authjs.session-token", value: TEST_SESSION_TOKEN, url: baseURL }]);
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
  ).toEqual([]);
}

async function expectFitsWidth(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function expectTouchTargets(page: Page) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a, button, input, select, textarea, [role=radio]")]
      // Skip hidden helpers, such as React Aria's aria-hidden autofill input.
      .filter(
        (el) =>
          el.offsetParent !== null &&
          !el.closest("dialog:not([open])") &&
          !el.closest('[aria-hidden="true"]'),
      )
      // A checkbox or radio inside a label is tapped through its label.
      .map((el) => ({
        el,
        box: ((el as HTMLInputElement).type === "checkbox" ||
        (el as HTMLInputElement).type === "radio"
          ? (el.closest("label") ?? el)
          : el
        ).getBoundingClientRect(),
      }))
      .filter(({ box }) => box.width > 0 && (box.height < 44 || box.width < 44))
      .map(({ el, box }) => `${el.tagName} "${el.textContent?.trim()}" ${box.width}x${box.height}`),
  );
  expect(small).toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    for (const path of SIGNED_OUT) {
      test(`signed out ${path}`, async ({ page }) => {
        await page.goto(path);
        await expectAccessible(page);
        await expectFitsWidth(page);
        if (test.info().project.name !== "desktop") await expectTouchTargets(page);
      });
    }

    for (const path of SIGNED_IN) {
      test(`signed in ${path}`, async ({ page, baseURL }) => {
        await signIn(page, baseURL!);
        await page.goto(path);
        // The sign-in page also has an h1, so make sure the session was accepted.
        expect(new URL(page.url()).pathname).not.toBe("/sign-in");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expectAccessible(page);
        await expectFitsWidth(page);
        if (test.info().project.name !== "desktop") await expectTouchTargets(page);
      });
    }
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`the event form's help panels open and pass in ${scheme}`, async ({ page, baseURL }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await signIn(page, baseURL!);
    await page.goto("/events/new");
    await page.getByText("How a singer jam works").click();
    for (const name of ["About theme", "About time plan", "About deadlines"]) {
      const button = page.getByRole("button", { name });
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
    }
    await expect(page.getByText("ask them, privately, to reveal it")).toBeVisible();
    await expectAccessible(page);
    await expectFitsWidth(page);
    if (test.info().project.name !== "desktop") await expectTouchTargets(page);
    await page.getByRole("button", { name: "About theme" }).click();
    await expect(page.getByText(/gives the playlist a shape/)).toBeHidden();
  });
}

test("the date field's calendar opens, passes, and sets the date", async ({ page, baseURL }) => {
  await signIn(page, baseURL!);
  await page.goto("/events/new");
  await page.getByRole("button", { name: "Open calendar" }).click();
  const calendar = page.getByRole("dialog", { name: "Choose date" });
  await expect(calendar).toBeVisible();
  await expectAccessible(page);
  await expectFitsWidth(page);
  // Day 15 of the month the calendar opened on.
  await calendar.getByRole("button", { name: /15/ }).first().click();
  await expect(calendar).toBeHidden();
  await expect(page.locator('input[name="date"]')).toHaveValue(/^\d{4}-\d{2}-15$/);
});

test("the display name sheet closes with Esc and returns focus to its row", async ({
  page,
  baseURL,
}) => {
  await signIn(page, baseURL!);
  await page.goto("/profile");
  const row = page.getByRole("button", { name: /Display name/ });
  await row.click();
  const sheet = page.getByRole("dialog", { name: "Display name" });
  await expect(sheet).toBeVisible();
  // Scan once the slide-in has finished: mid-fade text has lower contrast.
  await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(row).toBeFocused();
});

test("the display name sheet keeps what was typed after an error, and closes on save", async ({
  page,
  baseURL,
}) => {
  await signIn(page, baseURL!);
  await page.goto("/profile");
  await page.getByRole("button", { name: /Display name/ }).click();
  const input = page.getByRole("textbox", { name: "Display name" });
  const tooLong = "x".repeat(61);
  await input.evaluate((el: HTMLInputElement, v) => {
    el.removeAttribute("maxlength");
    el.value = v;
  }, tooLong);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/Keep it under 60 characters/)).toBeVisible();
  await expect(input).toHaveValue(tooLong);

  await input.fill("Noa Levi");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: /Display name/ })).toContainText("Noa Levi");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the sheet appears without animation", async ({ page, baseURL }) => {
    await signIn(page, baseURL!);
    await page.goto("/profile");
    await page.getByRole("button", { name: /Display name/ }).click();
    const duration = await page
      .getByRole("dialog")
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration) || 0);
    expect(duration).toBeLessThan(0.01);
  });
});
