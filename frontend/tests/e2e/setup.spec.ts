import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ENGINE = "http://127.0.0.1:8765";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const unique = () => `Setup ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Browser projects run in parallel against one mock engine, so every test works on its own copy of a seeded project. */
async function fresh(request: APIRequestContext, from: string) {
  const name = unique();
  const res = await request.post(`${ENGINE}/__mock/clone`, { data: { from, name } });
  expect(res.ok()).toBe(true);
  const { id } = await res.json();
  return { id: id as string, name };
}

async function open(page: Page, id: string, name: string) {
  await page.goto(`/projects/${id}/setup`);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Languages" })).toBeVisible();
}

const settled = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );

test.describe("Setup", () => {
  test("choices save as they are made and survive a reload", async ({ page, request }) => {
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    const next = page.getByRole("button", { name: "Continue to script" });
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(next).toHaveAccessibleDescription("Confirm voice permission to continue");

    await page.getByRole("checkbox", { name: "I have permission to clone this voice" }).check();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await expect(next).not.toHaveAttribute("aria-disabled", "true");

    await page.getByRole("combobox", { name: "Add a language" }).click();
    await page.getByRole("option", { name: "French" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "French" })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("checkbox", { name: "I have permission to clone this voice" })).toBeChecked();
    await expect(page.getByRole("listitem").filter({ hasText: "French" })).toBeVisible();

    await page.getByRole("button", { name: "Remove French" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "French" })).toHaveCount(0);
  });

  test("a voice the model cannot speak is greyed out with the reason", async ({ page, request }) => {
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    await page.getByRole("combobox", { name: "Add a language" }).click();
    const option = page.getByRole("option", { name: /Japanese/ });
    await expect(option).toHaveAttribute("aria-disabled", "true");
    await expect(option).toContainText("can't speak Japanese");
  });

  test("uploads a real voice sample through the browser and removes it", async ({ page, request }) => {
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    await page.getByTestId("reference-S1").setInputFiles({
      name: "me.wav",
      mimeType: "audio/wav",
      buffer: Buffer.from("RIFFfakewavedata"),
    });
    await expect(page.getByText("Voice sample added")).toBeVisible();
    await page.getByRole("button", { name: "Remove voice sample for Speaker 1" }).click();
    await expect(page.getByText("Voice sample added")).toHaveCount(0);
  });

  test("a model picker traps focus, closes on Escape and returns focus", async ({
    page,
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    const trigger = page.getByRole("button", { name: "Change Listen model" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: /listen model/i });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press("Tab");
      const where = await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        return `${document.querySelector("dialog[open]")!.contains(a)} ${a.tagName} ${a.getAttribute("aria-label") ?? a.textContent?.slice(0, 30)}`;
      });
      expect(where, `after ${i + 1} Tab presses`).toMatch(/^true/);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("continuing starts the script job and locks the choices while it runs", async ({ page, request }) => {
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    await page.getByRole("checkbox", { name: "I have permission to clone this voice" }).check();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Continue to script" }).click();
    await expect(page.getByText("Preparing your script.")).toBeVisible();
    await expect(page.getByRole("switch", { name: /Use the speaker's own voice/ })).toBeDisabled();
  });

  test("starting the script again asks first, lists what is lost and kept, then removes the script", async ({
    page,
    request,
  }) => {
    const { id, name } = await fresh(request, "Launch announcement");
    await open(page, id, name);
    await expect(page.getByRole("link", { name: "Go to script" })).toBeVisible();
    await page.getByRole("button", { name: "Start script again" }).click();
    const dialog = page.getByRole("alertdialog", { name: "Start the script again?" });
    await expect(dialog).toContainText("All 4 lines");
    await expect(dialog).toContainText("3 versions");
    await dialog.getByRole("button", { name: "Remove the script" }).click();
    await expect(page.getByRole("button", { name: "Continue to script" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Start script again" })).toHaveCount(0);
  });

  test("phones get the bottom tab bar, and the action bar clears it", async ({ page, request, isMobile }) => {
    test.skip(!isMobile, "phone only");
    const { id, name } = await fresh(request, "Podcast clip 14");
    await open(page, id, name);
    const tabs = page.locator("nav[aria-label='Project steps']").last();
    await expect(tabs).toBeVisible();
    const action = page.getByRole("button", { name: "Continue to script" });
    await action.scrollIntoViewIfNeeded();
    const bar = await tabs.boundingBox();
    const button = await action.boundingBox();
    expect(button!.y + button!.height, "the primary action is hidden behind the tab bar").toBeLessThanOrEqual(
      bar!.y,
    );
    expect(button!.height).toBeGreaterThanOrEqual(44);
    const configured = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(configured);
  });

  test("fits a 360px-wide screen without sideways scrolling", async ({ page, request, isMobile }) => {
    test.skip(isMobile, "uses an explicit 360px viewport");
    const { id, name } = await fresh(request, "Podcast clip 14");
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, id, name);
    await page.getByText(/Timing options/).click();
    await page.getByRole("button", { name: "Show details" }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("Setup accessibility (axe, WCAG 2.2 AA)", () => {
  // Same Firefox axe crash as in foundation.spec.ts; Chromium and WebKit run these scans.
  test.skip(({ browserName }) => browserName === "firefox", "axe crashes Firefox on this page");

  for (const theme of ["dark", "light"] as const) {
    test(`page, details and model picker in ${theme} theme have no violations`, async ({ page, request }) => {
      const { id, name } = await fresh(request, "Launch announcement");
      await page.emulateMedia({ colorScheme: theme });
      await open(page, id, name);
      const scan = async (label: string) => {
        await settled(page);
        const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect(r.violations.map((v) => `${label} ${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      };
      await scan("page");
      await page.getByText(/Timing options/).click();
      await page.getByRole("button", { name: "Show details" }).click();
      await scan("details");
      await page.getByRole("button", { name: "Change Voice model" }).click();
      await expect(page.getByRole("dialog", { name: /voice model/i })).toBeVisible();
      await scan("picker");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Start script again" }).click();
      await expect(page.getByRole("alertdialog")).toBeVisible();
      await scan("confirm");
    });
  }
});
