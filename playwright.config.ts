import { defineConfig, devices } from '@playwright/test'

/** Smoke suite against the site's Nitro server, as the image runs it (Spec 18). Build it first: `pnpm build:preview`. */
export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  projects: [
    { name: 'chromium', testDir: 'test/e2e', use: devices['Desktop Chrome'] },
    // Smoothness, counted in a Chromium trace (issue 224), one test at a time.
    { name: 'perf', testDir: 'test/perf', use: devices['Desktop Chrome'], workers: 1 },
    // Safari and iOS behaviour, in CI only (Spec 18).
    ...(process.env.CI ? [{ name: 'webkit', testDir: 'test/e2e', use: devices['Desktop Safari'] }] : []),
  ],
  webServer: {
    command: 'PORT=4173 node .output/server/index.mjs',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})
