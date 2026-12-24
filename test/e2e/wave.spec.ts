import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 12 / #22: the first wave line docks under the header, its boat follows the scroll.
test.use({ locale: 'fr-FR' })

/**
 * How far the docked boat has sailed along the header.
 * @param page The Playwright page.
 * @returns The `--hp-p` value, from 0 to 1.
 */
const progress = (page: import('@playwright/test').Page) =>
  page.evaluate(() => Number(document.documentElement.style.getPropertyValue('--hp-p')))

for (const width of [1280, 360]) {
  test(`docks and follows the scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await gotoHydrated(page, '/e2e/anchors')
    await expect(page.locator('html')).not.toHaveClass(/hp-on/)
    await page.evaluate(() => scrollTo(0, 800))
    await expect(page.locator('html')).toHaveClass(/hp-on/)
    const early = await progress(page)
    await page.evaluate(() => scrollTo(0, 4000))
    await expect.poll(() => progress(page)).toBeGreaterThan(early)
    await page.evaluate(() => scrollTo(0, 0))
    await expect(page.locator('html')).not.toHaveClass(/hp-on/)
  })
}
