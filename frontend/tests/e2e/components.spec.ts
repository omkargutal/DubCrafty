import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

// Scanning mid fade-in blends text with the backdrop and reports false contrast failures.
const settled = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );

async function open(page: Page) {
  await page.goto("/dev/components");
  await expect(page.getByRole("heading", { level: 1, name: "Components" })).toBeVisible();
  // Date-based examples render after hydration; wait so tests see the final page.
  await expect(page.getByRole("link", { name: /Product demo/ })).toBeVisible();
}

test.describe("component behaviour in a real browser", () => {
  test("a modal dialog traps focus, closes on Escape and returns focus to its trigger", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await open(page);
    const trigger = page.getByRole("button", { name: "Dialog", exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Voice permission" });
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() =>
        document.querySelector("dialog[open]")!.contains(document.activeElement),
      );
      expect(inside, `focus escaped the dialog after ${i + 1} Tab presses`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("a destructive confirm focuses Cancel, ignores backdrop clicks and closes on Escape", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await open(page);
    await page.getByRole("button", { name: "More actions for Product demo" }).first().click();
    await page.getByRole("menuitem", { name: "Delete…" }).click();

    const dialog = page.getByRole("alertdialog", { name: /Delete “Product demo”/ });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();

    await page.mouse.click(5, 5); // the backdrop
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("toasts: success fades, errors stay until dismissed", async ({ page }) => {
    await page.clock.install();
    await open(page);
    // Scoped to the notification region: the gallery's own banners also use role="status".
    const notifications = page.getByRole("region", { name: "Notifications" });
    await page.getByRole("button", { name: "Success toast" }).click();
    await page.getByRole("button", { name: "Error toast" }).click();
    await expect(notifications.getByRole("status")).toContainText("Version 4 is ready.");
    await expect(notifications.getByRole("alert")).toContainText("Not enough free disk space");

    await page.clock.fastForward(7000);
    await expect(notifications.getByText("Version 4 is ready.")).toHaveCount(0);
    await expect(notifications.getByRole("alert")).toContainText("Not enough free disk space");

    // The fake clock also freezes animation frames, which Playwright waits on before clicking.
    await page.clock.resume();
    await page.getByRole("button", { name: "Dismiss notification" }).click();
    await expect(notifications.getByText(/Not enough free disk space/)).toHaveCount(0);
  });

  test("select works from the keyboard and skips unavailable options", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await open(page);
    const combo = page.getByRole("combobox", { name: "Listening model" });
    await combo.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(combo).toHaveText(/Whisper small/);
    await expect(combo).toBeFocused();
  });

  test("tabs move with the arrow keys", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await open(page);
    await page.getByRole("tab", { name: "Hindi" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: /Marathi/ })).toBeFocused();
    await expect(page.getByRole("tabpanel")).toContainText("No script yet.");
  });

  test("a disabled button keeps its reason for assistive tech", async ({ page }) => {
    await open(page);
    const button = page.getByRole("button", { name: "Disabled" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAccessibleDescription("Select at least one line to dub.");
  });

  test("project steps: top stepper on larger screens, bottom tab bar on phones", async ({
    page,
    isMobile,
  }) => {
    await open(page);
    const nav = page.getByRole("navigation", { name: "Project steps" });
    // Both exist in the gallery; CSS shows exactly one per breakpoint.
    const visible = await nav.evaluateAll(
      (els) => els.filter((el) => getComputedStyle(el).display !== "none").length,
    );
    expect(visible).toBe(1);
    const bar = page.locator("nav[aria-label='Project steps']").last();
    expect(await bar.isVisible()).toBe(Boolean(isMobile));
  });

  test("phone touch targets are at least 44px", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await open(page);
    const buttons = page.locator(
      [
        "section[aria-labelledby='g-buttons'] button:not([data-variant='link'])",
        "section[aria-labelledby='g-buttons'] a",
        "section[aria-labelledby='g-inputs'] input:not([type])",
        "section[aria-labelledby='g-inputs'] input[type='number']",
        "section[aria-labelledby='g-inputs'] [role='combobox']",
        "section[aria-labelledby='g-inputs'] [role='switch']",
      ].join(", "),
    );
    const count = await buttons.count();
    expect(count).toBeGreaterThan(12);
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox();
      const name = (await buttons.nth(i).textContent()) || (await buttons.nth(i).getAttribute("aria-label"));
      expect(box!.height, `${name} height`).toBeGreaterThanOrEqual(44);
      expect(box!.width, `${name} width`).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe("accessibility with overlays open", () => {
  // Same Firefox axe crash as in foundation.spec.ts; Chromium and WebKit run these scans.
  test.skip(({ browserName }) => browserName === "firefox", "axe crashes Firefox on this page");

  for (const theme of ["dark", "light"] as const) {
    test(`confirm dialog open in ${theme} theme has no violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await open(page);
      await page.getByRole("button", { name: "More actions for Product demo" }).first().click();
      await page.getByRole("menuitem", { name: "Delete…" }).click();
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await settled(page);
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });

    test(`menu and select open in ${theme} theme have no violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await open(page);
      await page.getByRole("combobox", { name: "Listening model" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await settled(page);
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });
  }
});
