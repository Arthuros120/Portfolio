import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The tools section (#34, Spec 07): groups of tiles, a sentence on hover or focus, a pinned panel on click.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every group and tool is readable in the static HTML', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#skills')
    await expect(section.locator('h3')).toHaveText(['Langages', 'Frameworks', 'Données', 'DevOps et outils', 'Cloud et hébergement', 'Qualité et sécurité', 'Gestion de projet et conception', 'IA', 'Architecture et méthodes'])
    // Every tool is in the HTML for search engines (decision 76), its sentence too.
    await expect(section.locator('.skill__tile')).toHaveCount(90)
    for (const tool of await section.locator('.skill').all()) {
      const name = await tool.locator('.skill__tile').textContent()
      expect((await tool.textContent())!.length).toBeGreaterThan(name!.length + 10)
    }
    await expect(section.getByRole('button', { name: 'Odoo' })).toHaveCount(1)
  })
})

test('focus shows a tool\'s sentence, Enter pins its panel with the projects that use it', async ({ page }) => {
  await gotoHydrated(page, '/')
  const tile = page.locator('#skills').getByRole('button', { name: 'TypeScript' })
  // The section, not the tile: inside a section skipped by content-visibility, WebKit gives the tile an empty box that
  // already counts as on screen, so nothing scrolls and the section never nears the screen.
  await page.locator('#skills').scrollIntoViewIfNeeded()
  // The section hydrates as it nears the screen, and nothing on it tells when: a focus before that says nothing.
  await expect(async () => {
    await tile.blur()
    await tile.focus()
    await expect(page.getByRole('tooltip')).toContainText('Le langage de MonOrga', { timeout: 500 })
  }).toPass()
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Depuis octobre 2023')
  await panel.getByRole('link', { name: 'MonOrga' }).click()
  await expect(page).toHaveURL(/[?&]project=monorga\b/)
  await expect(page.getByRole('dialog', { name: 'MonOrga' })).toBeVisible()
})

test('every tool shows at once, its mark behind a skeleton until their image is there', async ({ page }) => {
  const { promise: held, resolve: release } = Promise.withResolvers<undefined>()
  await page.route('**/skill-marks*.svg', async (route) => {
    await held
    await route.continue()
  })
  // Not gotoHydrated: WebKit asks for the image with the page, whose load event would wait for it.
  await page.goto('/', { waitUntil: 'commit' })
  const section = page.locator('#skills')
  await expect(section.locator('.skill__tile')).toHaveCount(90)
  await expect(section.getByRole('button', { name: /Voir tous les outils/ })).toHaveCount(0)
  await section.scrollIntoViewIfNeeded()
  await expect(section.locator('.skill__tile--waiting')).toHaveCount(90)
  release(undefined)
  await expect(section.locator('.skill__tile--waiting')).toHaveCount(0)
  // ub-mode has no free mark: its initials.
  await expect(section.locator('.skill__tile[data-initials]')).toHaveCount(1)
})

test('the tools show their initials when the image of the marks fails', async ({ page }) => {
  await page.route('**/skill-marks*.svg', route => route.abort())
  await gotoHydrated(page, '/')
  const section = page.locator('#skills')
  await section.scrollIntoViewIfNeeded()
  await expect(section.locator('.skill__tile[data-initials]')).toHaveCount(90)
  await expect(section.locator('.skill__tile--waiting')).toHaveCount(0)
})
