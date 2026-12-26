import { defineConfig, devices } from '@playwright/test'
import base from './playwright.config'

/**
 * Comparison of the site with its mockup (Spec 18, issue 220), apart from the smoke suite: `pnpm test:e2e` stays the
 * quick check of the pre-push hook. Chromium only, the browser that draws the boards.
 */
export default defineConfig({
  ...base,
  testDir: 'test/mockup',
  // Drawn by the test itself from the board, on this machine: never committed, never updated by hand.
  snapshotPathTemplate: '.mockup/reference/{arg}{ext}',
  updateSnapshots: 'none',
  retries: 0,
  // The whole home page is one image of 40 million pixels.
  timeout: 60_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  projects: [
    { name: 'mockup', use: devices['Desktop Chrome'], testIgnore: '**/audit.spec.ts' },
    // Reads what the comparison of every board wrote.
    { name: 'audit', testMatch: '**/audit.spec.ts', dependencies: ['mockup'] },
  ],
})
