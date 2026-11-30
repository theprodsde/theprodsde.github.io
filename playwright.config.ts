import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3002";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.pw.ts",
  fullyParallel: true,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/serve-static.mjs",
    url: `${baseURL}/resources/neetcode-150/NeetCode150_Interactive.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
