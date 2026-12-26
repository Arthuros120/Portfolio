import { defineConfig, devices } from '@playwright/test'
import { ADMIN_ENVIRONMENT } from './test/e2e/adminArea'

/** The tests of the private area (Spec 21). */
const ADMIN_TESTS = '**/admin-*.spec.ts'

/** Smoke suite against the site's Nitro server, as the image runs it (Spec 18). Build it first: `pnpm build:preview`. */
export default defineConfig({
  testDir: 'test/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'], testIgnore: ADMIN_TESTS },
    // Smoothness, counted in a Chromium trace (issue 224), one test at a time.
    { name: 'perf', testDir: 'test/perf', use: devices['Desktop Chrome'], workers: 1 },
    // The private area: one test at a time, because they share a database, and in Chromium only, which has a virtual
    // passkey device.
    { name: 'admin', use: devices['Desktop Chrome'], testMatch: ADMIN_TESTS, workers: 1 },
    // Safari and iOS behaviour, in CI only (Spec 18).
    ...(process.env.CI ? [{ name: 'webkit', use: devices['Desktop Safari'], testIgnore: ADMIN_TESTS }] : []),
  ],
  webServer: [
    {
      command: 'PORT=4173 node .output/server/index.mjs',
      url: 'http://localhost:4173',
      // The private area is on in the tests, with a database of its own and made-up secrets.
      env: ADMIN_ENVIRONMENT,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The site as it runs until Arthur opens the area: public-weight.spec.ts compares the two.
      command: 'PORT=4174 node .output/server/index.mjs',
      url: 'http://localhost:4174',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
