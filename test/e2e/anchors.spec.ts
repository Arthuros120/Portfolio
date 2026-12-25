import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 02 / #20: anchors reach each section under the header, focus lands on its title,
// the hash is written; Contact and the returns to the scene raise the sea.
test.use({ locale: 'fr-FR' })

const sections = { Parcours: 'path', Projets: 'projects', Compétences: 'skills' }

test('header anchors reach each section and focus its title', async ({ page }) => {
  await gotoHydrated(page, '/e2e/anchors')
  for (const [label, id] of Object.entries(sections)) {
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: label }).click()
    const title = page.locator(`#${id} h2`)
    await expect(title).toBeFocused()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
    // The link of the section being read is marked (mockup `.navl.cur`, issue 180).
    await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'true')
    const top = await title.evaluate(el => el.getBoundingClientRect().top)
    expect(top).toBeGreaterThanOrEqual(56)
    expect(top).toBeLessThan(160)
  }
})

test('Contact raises the sea, then the return to the scene ends at the top', async ({ page }) => {
  await gotoHydrated(page, '/e2e/anchors')
  await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
  await expect(page.locator('.trip')).toBeAttached()
  await expect(page.locator('#contact h2')).toBeFocused({ timeout: 4000 })
  await expect(page.locator('.trip')).not.toBeAttached()

  await page.getByRole('contentinfo').getByRole('link', { name: 'Retour à la scène' }).click()
  await expect(page.locator('#content')).toBeFocused({ timeout: 4000 })
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

// Issue 180, mockup board Main `.totop`: once the path is above the screen, a floating return sails back up to it.
test('the floating return shows below the path and sails back up with the sea', async ({ page }) => {
  await gotoHydrated(page, '/')
  const back = page.locator('main').getByRole('link', { name: 'Retour à la scène' })
  await expect(back).toBeHidden()
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Compétences' }).click()
  await expect(page.locator('#skills h2')).toBeFocused({ timeout: 4000 })
  await expect(back).toBeVisible()
  await back.click()
  await expect(page.locator('.trip')).toBeAttached()
  // The full home page, not the light fixture: going back up renders every section skipped by content-visibility,
  // and WebKit on CI took more than 4 s to land there.
  await expect(page).toHaveURL(/#path$/, { timeout: 10000 })
  await expect(back).toBeHidden()
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('Contact jumps at once, without the sea', async ({ page }) => {
    await gotoHydrated(page, '/e2e/anchors')
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
    await expect(page.locator('#contact h2')).toBeFocused()
    await expect(page.locator('.trip')).not.toBeAttached()
  })
})

// Issue 128: an address opened with an anchor stays at its section, and the page hydrates without an error.
for (const [path, id] of [['/#projects', 'projects'], ['/mentions-legales#cookies', 'cookies']]) {
  test(`${path} opens at its anchor without a hydration error`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', error => errors.push(error.message))
    await gotoHydrated(page, path)
    // The header hydrates when the browser is idle: its popovers were the ones that failed.
    await page.getByRole('banner').hover()
    await page.waitForTimeout(500)
    // In view, not at the top: near the end of a short page the browser cannot bring the anchor any higher.
    await expect(page.locator(`#${id}`)).toBeInViewport()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    expect(errors).toEqual([])
  })
}

// Issue 231: the sections far below are not drawn before they near the screen; their estimated heights decide where an
// anchor lands, and WebKit does not correct a wrong one.
for (const width of [1280, 390]) {
  test(`the home page's anchors land on their titles at ${width}px`, async ({ browser }) => {
    test.setTimeout(60_000)
    for (const id of ['projects', 'skills', 'about', 'contact']) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, locale: 'fr-FR' })
      await gotoHydrated(page, `/#${id}`)
      // The section starts under the header, where `scroll-padding-top` ends (40 or 72 px).
      /**
       * Where the section starts.
       * @returns Its distance from the top of the screen, in pixels.
       */
      const top = async () => (await page.locator(`#${id}`).boundingBox())!.y
      await expect.poll(top).toBeLessThan(100)
      expect(await top()).toBeGreaterThanOrEqual(0)
      await expect(page.locator(`#${id} h2`)).toBeInViewport()
      await page.close()
    }
  })

  test(`the estimated heights of the sections match the drawn ones at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await gotoHydrated(page, '/')
    /**
     * The heights of the two sections drawn late.
     * @returns The heights, in pixels.
     */
    const heights = () => page.evaluate(() => ['skills', 'about'].map(id => document.querySelector<HTMLElement>(`#${id} > *`)!.offsetHeight))
    const estimated = await heights()
    await page.addStyleTag({ content: '#skills > *, #about > * { content-visibility: visible !important }' })
    const drawn = await heights()
    drawn.forEach((height, index) => expect(Math.abs(estimated[index]! - height) / height).toBeLessThan(0.1))
  })
}
