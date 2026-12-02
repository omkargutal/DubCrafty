import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const unique = () => `E2E ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

async function open(page: Page) {
  await page.goto("/projects");
  await expect(page.getByRole("heading", { level: 1, name: "My projects" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Product demo/ })).toBeVisible();
}

test.describe("My projects", () => {
  test("the home page leads to My projects", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("lists projects with status and next step, and filters them", async ({ page }) => {
    await open(page);
    await expect(page.getByText("Review Required").first()).toBeVisible();
    await page.getByRole("searchbox", { name: "Search projects" }).fill("launch");
    await expect(page.getByRole("link", { name: /Launch announcement/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Product demo/ })).toHaveCount(0);
  });

  test("search, status and sort survive a refresh and a bookmarked link", async ({ page }) => {
    await open(page);
    await page.getByRole("searchbox", { name: "Search projects" }).fill("cook");
    await expect(page).toHaveURL(/[?&]q=cook/);
    await page.reload();
    await expect(page.getByRole("searchbox", { name: "Search projects" })).toHaveValue("cook");
    await expect(page.getByRole("link", { name: /Cooking tutorial/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Product demo/ })).toHaveCount(0);

    await page.goto("/projects?status=failed&sort=name");
    await expect(page.getByRole("radio", { name: /Failed/ })).toBeChecked();
    await expect(page.getByRole("combobox", { name: "Sort by" })).toHaveText(/Name/);
    await expect(page.getByRole("link", { name: /Cooking tutorial/ })).toBeVisible();
  });

  test("opens a project and shows versions per language", async ({ page }) => {
    await open(page);
    await page
      .getByRole("link", { name: /Launch announcement/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1, name: "Launch announcement" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Hindi" })).toContainText("Hindi v2");
    await expect(
      page
        .getByRole("link", { name: "Back to My projects" })
        .or(page.getByRole("link", { name: "My projects" }).last()),
    ).toBeVisible();
  });

  test("creates a project from a video, which is protected while it imports", async ({ page }) => {
    const name = unique();
    await open(page);
    await page.getByRole("button", { name: "New project" }).click();
    const dialog = page.getByRole("dialog", { name: "New project" });
    await dialog.locator('input[type="file"]').setInputFiles({
      name: "clip.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.from("video bytes"),
    });
    await dialog.getByRole("textbox", { name: "Project name" }).fill(name);
    await dialog.getByRole("button", { name: "Add video" }).click();
    await expect(page.getByRole("link", { name: new RegExp(name) })).toBeVisible();

    // Its import job is still running, so the engine would refuse; the menu says so up front.
    await page.getByRole("button", { name: `More actions for ${name}` }).click();
    await expect(page.getByRole("menuitem", { name: "Delete…" })).toHaveAttribute("aria-disabled", "true");
  });

  test("an unsupported file is refused in plain words", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "New project" }).click();
    const dialog = page.getByRole("dialog", { name: "New project" });
    await dialog
      .locator('input[type="file"]')
      .setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await expect(
      dialog.getByText("That file type isn't supported. Use MP4, MOV, MKV or WebM."),
    ).toBeVisible();
  });

  test("the create dialog keeps focus inside and returns it on Escape", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await open(page);
    const trigger = page.getByRole("button", { name: "New project" });
    await trigger.click();
    await expect(page.getByRole("dialog", { name: "New project" })).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() => document.querySelector("dialog[open]")!.contains(document.activeElement)),
      ).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("phones do not scroll sideways on My projects or a project", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    const width = page.viewportSize()!.width;
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page
      .getByRole("link", { name: /Launch announcement/ })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1, name: "Launch announcement" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test("fits 360px without sideways scrolling, with the dialog open", async ({ page, isMobile }) => {
    test.skip(isMobile, "uses an explicit viewport");
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page);
    await page.getByRole("button", { name: "New project" }).click();
    await expect(page.getByRole("dialog", { name: "New project" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("My projects accessibility", () => {
  // Same Firefox-on-macOS axe crash as in foundation.spec.ts; Chromium and WebKit run these scans.
  test.skip(({ browserName }) => browserName === "firefox", "axe crashes Firefox (see foundation.spec.ts)");

  for (const theme of ["dark", "light"] as const) {
    test(`list, project and create dialog in ${theme} theme have no violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await open(page);
      const scan = async (label: string) => {
        // Scanning mid fade-in blends text with the backdrop and reports false contrast failures.
        await page.evaluate(() =>
          Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
              .map((a) => a.finished.catch(() => {})),
          ),
        );
        const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect(r.violations.map((v) => `${label} ${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      };
      await scan("list");
      await page.getByRole("button", { name: "New project" }).click();
      await expect(page.getByRole("dialog", { name: "New project" })).toBeVisible();
      await scan("dialog");
      await page.keyboard.press("Escape");
      await page
        .getByRole("link", { name: /Launch announcement/ })
        .first()
        .click();
      await expect(page.getByRole("heading", { level: 1, name: "Launch announcement" })).toBeVisible();
      await scan("project");
    });
  }
});
