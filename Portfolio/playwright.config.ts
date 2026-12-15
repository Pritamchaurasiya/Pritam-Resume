import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: /.*\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    // Playwright cannot mock requests that a service worker handles.
    serviceWorkers: "block",
    actionTimeout: 0,
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: "Desktop Chrome",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "Mobile Chrome",
      use: {
        ...devices["Pixel 4"],
        viewport: { width: 375, height: 812 },
      },
    },
    {
      name: "Mobile Safari",
      use: {
        ...devices["iPhone SE"],
        viewport: { width: 375, height: 667 },
      },
    },
  ],
  webServer: {
    // CI tests the exported site that visitors receive; local runs use the dev server.
    command: process.env.CI ? "npm run build && node scripts/serve-out.mjs" : "npm run dev",
    port: 3000,
    timeout: 300000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_TURBOPACK: "1",
      // Tests mock the API. An unroutable host keeps them away from the real one.
      NEXT_PUBLIC_API_URL: "http://api.invalid",
    },
  },
});
