import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ROUTES = ["/projects", "/dev/foundation", "/dev/components"] as const;
const THEMES = ["dark", "light"] as const;
// Firefox 159 under Playwright on macOS crashes the tab when axe analyses /dev/components after its client-rendered
// project cards mount. Accessibility rules are DOM-based and engine-independent, so Chromium and WebKit run them;
// every behavioural test still runs in Firefox. Revisit if Linux CI shows Firefox is fine.
const FIREFOX_AXE_REASON = "axe crashes Firefox on this page (see the note at the top of this file)";

test.describe("foundation shell", () => {
  test("renders with one h1, landmarks and the brand fonts", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByRole("link", { name: /Product demo/ })).toBeVisible();
    await expect(page).toHaveTitle(/DubCrafty/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
    const family = await page
      .getByRole("heading", { level: 1 })
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(family).toMatch(/Bricolage/i);
  });

  test("skip link is the first tab stop and moves focus to main", async ({ page, isMobile, browserName }) => {
    test.skip(isMobile, "keyboard flow is checked on desktop");
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to content" });
    if (browserName === "webkit") {
      // Safari does not Tab to links unless a browser setting is on, so check the link itself, not the Tab order.
      await skip.focus();
    } else {
      await page.keyboard.press("Tab");
    }
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });

  test("serves the DubCrafty favicon files so no stale icon from another project can show", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const hrefs = await page
      .locator('link[rel~="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const url of [...hrefs, new URL("/favicon.ico", page.url()).href]) {
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      expect(response.headers()["content-type"], url).toMatch(/image\//);
    }
  });

  test("follows the system theme and remembers a manual choice across reloads", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.getByRole("radio", { name: "Dark" }).check({ force: true });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload({ waitUntil: "domcontentloaded" });
    // Correct before hydration finishes: no flash of the wrong theme.
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  test("theme choices are touch-sized on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await page.goto("/");
    for (const name of ["System", "Light", "Dark"]) {
      const box = await page.getByRole("radio", { name }).boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("has no console errors or failed requests", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      // WebKit logs a cancelled route prefetch as a console error ("Fetch API cannot load ...?_rsc=... due to access
      // control checks"). Only that exact case is ignored; any other console error still fails the test.
      if (m.text().includes("_rsc=")) return;
      problems.push(m.text());
    });
    page.on("pageerror", (e) => {
      // Same cancelled route prefetch surfaces in WebKit as an unhandled rejection from the framework's router.
      if (e.message.includes("_rsc=")) return;
      problems.push(e.message);
    });
    page.on("requestfailed", (r) => {
      // Navigating away cancels whatever is in flight (route prefetches, the favicon); each engine words it differently.
      if (/abort|cancel/i.test(r.failure()?.errorText ?? "")) return;
      problems.push(`${r.method()} ${r.url()}: ${r.failure()?.errorText}`);
    });
    // A request that completes with an HTTP error is a real problem (a missing icon, a broken route).
    page.on("response", (r) => {
      if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
    });
    await page.goto("/");
    // Let the projects request finish; leaving mid-request cancels it, which engines report inconsistently.
    await expect(page.getByRole("link", { name: /Product demo/ })).toBeVisible();
    await page.goto("/dev/foundation");
    expect(problems).toEqual([]);
  });

  test("phones do not scroll sideways on any page", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    const configured = page.viewportSize()!.width;
    for (const route of ["/projects", "/dev/foundation", "/dev/components"]) {
      await page.goto(route);
      // Mobile emulation widens the layout viewport to fit overflowing content, so compare with the configured width.
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${route} is ${scrollWidth}px wide on a ${configured}px phone`).toBeLessThanOrEqual(
        configured,
      );
    }
  });

  test("fits a 360px-wide screen without sideways scrolling", async ({ page, isMobile }) => {
    // Mobile emulation widens the layout viewport to fit overflowing content, which hides the bug,
    // so this runs in the desktop project with an explicit narrow viewport.
    test.skip(isMobile, "uses an explicit 360px viewport");
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of ["/projects", "/dev/foundation", "/dev/components"]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("accessibility (axe, WCAG 2.2 AA)", () => {
  for (const route of ROUTES) {
    for (const theme of THEMES) {
      test(`${route} in ${theme} theme has no violations`, async ({ page, browserName }) => {
        test.skip(browserName === "firefox" && route === "/dev/components", FIREFOX_AXE_REASON);
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(route);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      });
    }
  }
});
