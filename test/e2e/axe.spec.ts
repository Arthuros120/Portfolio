import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 18, critical path 10 (issue 46): no accessibility violation on the landing, in both themes and both languages.
const pages = [
  { path: '/', locale: 'fr-FR' },
  { path: '/en', locale: 'en' },
]

/**
 * Waits until the scene has replaced its still picture and "Naviguer" has its final colours: a slow machine is still
 * fading them in when the scan starts, and a colour read halfway has no contrast.
 * @param page The Playwright page.
 */
async function sceneSettled(page: Page) {
  await expect(page.locator('.path-scene')).toHaveAttribute('data-drawn', 'true', { timeout: 20_000 })
  await page.locator('.path-scene__sail-button').evaluate(button => Promise.all(
    button.getAnimations({ subtree: true }).filter(animation => animation instanceof CSSTransition).map(animation => animation.finished),
  ))
}

for (const theme of ['light', 'dark'] as const) {
  for (const entry of pages) {
    test.describe(`${entry.path} in the ${theme} theme`, () => {
      test.use({ colorScheme: theme, locale: entry.locale })
      test('has no axe violation', async ({ page }) => {
        await gotoHydrated(page, entry.path)
        // The sections below the scene hydrate when idle; scan the page they end up in.
        await page.waitForTimeout(500)
        await sceneSettled(page)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      })
    })
  }
}
