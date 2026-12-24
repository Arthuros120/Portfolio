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
    await expect(section.locator('.skill__tile')).toHaveCount(87)
    await expect(section.locator('.skill__blurb')).toHaveCount(87)
    await expect(section.getByRole('button', { name: 'Odoo' })).toHaveCount(1)
  })
})

test('focus shows a tool\'s sentence, Enter pins its panel with the projects that use it', async ({ page }) => {
  await gotoHydrated(page, '/')
  const tile = page.locator('#skills').getByRole('button', { name: 'TypeScript' })
  // The section, not the tile: inside a section skipped by content-visibility, WebKit gives the tile an empty box that
  // already counts as on screen, so nothing scrolls and the section never nears the screen.
  await page.locator('#skills').scrollIntoViewIfNeeded()
  // The section hydrates as it nears the screen; its marks are all there once it has.
  await expect(page.locator('#skills .skill__mark--waiting')).toHaveCount(0)
  await tile.focus()
  await expect(page.getByRole('tooltip')).toContainText('Le langage de MonOrga')
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Depuis octobre 2023')
  await panel.getByRole('link', { name: 'MonOrga' }).click()
  await expect(page).toHaveURL(/[?&]project=monorga\b/)
  await expect(page.getByRole('dialog', { name: 'MonOrga' })).toBeVisible()
})

test('every tool shows at once, the marks not sent with the page load behind a skeleton as the section nears', async ({ page }) => {
  await gotoHydrated(page, '/')
  const section = page.locator('#skills')
  await page.waitForLoadState('networkidle')
  const { promise: held, resolve: release } = Promise.withResolvers<undefined>()
  await page.route('**/_nuxt/*.js', async (route) => {
    await held
    await route.continue()
  })
  await expect(section.locator('.skill__tile')).toHaveCount(87)
  await expect(section.getByRole('button', { name: /Voir tous les outils/ })).toHaveCount(0)
  await section.scrollIntoViewIfNeeded()
  await expect(section.locator('.skill__mark--waiting')).toHaveCount(60)
  release(undefined)
  await expect(section.locator('.skill__mark--waiting')).toHaveCount(0)
  // ub-mode has no free mark: its initials.
  await expect(section.locator('svg.skill__mark')).toHaveCount(86)
})
