import { defineConfig } from "@playwright/test";

// The end-to-end tests start their own backend (8001) and frontend (5174), with their own
// database and a fixed "today", so `npm test` needs nothing running and never touches real data.
const TEST_ENV = {
  ACCOUNTABLE_DB: "data/test/e2e.db",
  ACCOUNTABLE_TEST: "1",
  ACCOUNTABLE_TODAY: "2026-12-20",
};

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  outputDir: "../test-results",
  use: {
    baseURL: "http://localhost:5174",
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "uv run uvicorn accountable.main:app --app-dir backend --host 127.0.0.1 --port 8001",
      cwd: "..",
      url: "http://127.0.0.1:8001/api/health",
      env: TEST_ENV,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "npm --workspace frontend run dev -- --port 5174 --strictPort",
      cwd: "..",
      url: "http://localhost:5174",
      env: { ...TEST_ENV, ACCOUNTABLE_API_PORT: "8001" },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
