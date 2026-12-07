import { defineConfig, devices } from "@playwright/test";
import path from "node:path";
import os from "node:os";

const PORT = Number(process.env.PLAYWRIGHT_PORT || 3010);
const baseURL = `http://127.0.0.1:${PORT}`;
const e2eDataDir =
  process.env.LINTEL_E2E_DATA_DIR || path.join(os.tmpdir(), "lintel-e2e-data");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    locale: "es-MX",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: process.env.PLAYWRIGHT_NO_BUILD
      ? `npx next start -p ${PORT} -H 127.0.0.1`
      : `npx next build && npx next start -p ${PORT} -H 127.0.0.1`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      ...process.env,
      PORT: String(PORT),
      LINTEL_DATA_DIR: e2eDataDir,
      ANTHROPIC_API_KEY: "",
      DATA_BACKEND: "local",
    },
  },
});
