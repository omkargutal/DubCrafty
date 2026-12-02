import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
// Locally the installed Chrome is used (no browser download); CI installs Playwright's Chromium.
const channel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
    { name: "phone", use: { ...devices["Pixel 7"], channel } },
    // WebKit is the Safari engine: useful coverage, but not a replacement for real Safari on a Mac or iPhone.
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: [
    {
      // The mock engine stands in for the backend. A very long tick keeps seeded jobs where they are, so tests are repeatable.
      command: "MOCK_TICK_MS=3600000 npm run mock:api",
      url: "http://127.0.0.1:8765/api/projects",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `NEXT_PUBLIC_SHOW_DEV_PAGES=1 npm run build && npm run start -- -p ${PORT}`,
      url: `http://127.0.0.1:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
  ],
});
