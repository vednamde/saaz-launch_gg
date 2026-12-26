import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3010", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start",
    url: "http://127.0.0.1:3010/launch",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { LAUNCH_ADMIN_PIN: "test-launch-pin", LAUNCH_REDIRECT_URL: "/", NEXT_PUBLIC_LAUNCH_REDIRECT_URL: "/" },
  },
});
