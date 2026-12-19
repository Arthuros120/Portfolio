import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 18, critical path 10 (issue 46): no accessibility violation on the landing, in both themes and both languages.
const pages = [
  { path: '/', locale: 'fr-FR' },
  { path: '/en', locale: 'en' },
]

for (const theme of ['light', 'dark'] as const) {
  for (const entry of pages) {
    test.describe(`${entry.path} in the ${theme} theme`, () => {
      test.use({ colorScheme: theme, locale: entry.locale })
      test('has no axe violation', async ({ page }) => {
        await gotoHydrated(page, entry.path)
        // The sections below the scene hydrate when idle; scan the page they end up in.
        await page.waitForTimeout(500)
        const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(results.violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      })
    })
  }
}
