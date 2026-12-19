import { defineConfig, devices } from '@playwright/test'

/** Smoke suite against the site's Nitro server, as the image runs it (Spec 18). Build it first: `pnpm build:preview`. */
export default defineConfig({
  testDir: 'test/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    // Safari and iOS behaviour, in CI only (Spec 18).
    ...(process.env.CI ? [{ name: 'webkit', use: devices['Desktop Safari'] }] : []),
  ],
  webServer: {
    command: 'PORT=4173 node .output/server/index.mjs',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
