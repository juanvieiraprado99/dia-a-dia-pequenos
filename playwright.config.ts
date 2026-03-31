import dotenv from "dotenv";
import { defineConfig, devices } from "@playwright/test";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local", override: true });

export default defineConfig({
  globalSetup: "./e2e/global-setup.ts",
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 60_000,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: "http://localhost:3001",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3001",
    // Por defeito não reutilizar um dev server manual: esse processo pode não ter DATABASE_URL
    // e causa PrismaClientInitializationError nos testes. Para reutilizar: PW_REUSE_DEV_SERVER=1
    reuseExistingServer:
      process.env.PW_REUSE_DEV_SERVER === "1" && !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      AUTH_URL: process.env.AUTH_URL ?? "http://localhost:3001",
    },
  },
});
