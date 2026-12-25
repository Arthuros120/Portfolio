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
  page.evaluate(() => Number(document.querySelector<HTMLElement>('.hp')!.style.getPropertyValue('--hp-p')))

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

test('scrolls without restyling the page nor reading its layout (#225)', async ({ page }) => {
  await gotoHydrated(page, '/e2e/anchors')
  await page.evaluate(() => scrollTo(0, 800))
  await expect(page.locator('html')).toHaveClass(/hp-on/)
  // The page measures itself once more as it finishes starting: only what each scrolled frame costs counts here.
  await page.waitForTimeout(500)
  const early = await progress(page)
  const cost = await page.evaluate(async () => {
    let reads = 0
    let rootWrites = 0
    const read = Element.prototype.getBoundingClientRect
    Element.prototype.getBoundingClientRect = function () {
      reads++
      return read.call(this)
    }
    // The header measures the page twice as it starts: at once, then at the first call of its ResizeObserver, which may
    // come after the docking on a slow machine. Only what a scrolled frame costs counts, so wait for ten quiet frames.
    for (let quiet = 0, seen = reads; quiet < 10; quiet = reads === seen ? quiet + 1 : 0, seen = reads) {
      await new Promise(requestAnimationFrame)
    }
    reads = 0
    const watch = new MutationObserver(records => rootWrites += records.length)
    watch.observe(document.documentElement, { attributes: true })
    for (let step = 1; step <= 30; step++) {
      scrollTo(0, 800 + step * 50)
      await new Promise(requestAnimationFrame)
    }
    Element.prototype.getBoundingClientRect = read
    watch.disconnect()
    return { reads, rootWrites }
  })
  expect(cost).toEqual({ reads: 0, rootWrites: 0 })
  expect(await progress(page)).toBeGreaterThan(early)
})

test('docks at the right place after the page changed size', async ({ page }) => {
  await gotoHydrated(page, '/e2e/anchors')
  await page.evaluate(() => scrollTo(0, 800))
  await expect(page.locator('html')).toHaveClass(/hp-on/)
  await page.evaluate(() => {
    const block = document.createElement('div')
    block.style.height = '2000px'
    document.querySelector('[data-wave-first]')!.before(block)
    scrollTo(0, 800)
  })
  await expect(page.locator('html')).not.toHaveClass(/hp-on/)
})
