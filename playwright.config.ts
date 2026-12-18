import { defineConfig, devices } from '@playwright/test'

/** Smoke suite against the static output (Spec 18). Build it first: `pnpm generate:preview`. */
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
    command: 'pnpm exec sirv .output/public --port 4173 --quiet',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
