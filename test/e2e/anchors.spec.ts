import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 02 / #20: anchors reach each section under the header, focus lands on its title,
// the hash is written; Contact and the return to the top raise the sea.
test.use({ locale: 'fr-FR' })

const sections = { Parcours: 'path', Projets: 'projects', Compétences: 'skills' }

test('header anchors reach each section and focus its title', async ({ page }) => {
  await gotoHydrated(page, '/e2e/anchors')
  for (const [label, id] of Object.entries(sections)) {
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: label }).click()
    const title = page.locator(`#${id} h2`)
    await expect(title).toBeFocused()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
    const top = await title.evaluate(el => el.getBoundingClientRect().top)
    expect(top).toBeGreaterThanOrEqual(56)
    expect(top).toBeLessThan(120)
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

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('Contact jumps at once, without the sea', async ({ page }) => {
    await gotoHydrated(page, '/e2e/anchors')
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
    await expect(page.locator('#contact h2')).toBeFocused()
    await expect(page.locator('.trip')).not.toBeAttached()
  })
})
