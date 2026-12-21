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
    await expect(section.locator('h3')).toHaveText(['Langages', 'Frameworks', 'Données', 'DevOps et outils', 'Qualité et sécurité', 'Gestion de projet', 'IA'])
    await expect(section.locator('.skill__tile')).toHaveCount(21)
    // The others are listed by the noscript element, readable without JavaScript.
    await expect(section.locator('.skills__others li')).toHaveCount(34)
  })
})

test('focus shows a tool\'s sentence, Enter pins its panel with the projects that use it', async ({ page }) => {
  await gotoHydrated(page, '/')
  const tile = page.locator('#skills').getByRole('button', { name: 'TypeScript' })
  await tile.scrollIntoViewIfNeeded()
  await tile.focus()
  await expect(page.getByRole('tooltip')).toContainText('Le langage de MonOrga')
  await page.keyboard.press('Enter')
  const panel = page.getByRole('dialog')
  await expect(panel).toContainText('Depuis octobre 2023')
  await panel.getByRole('link', { name: 'MonOrga' }).click()
  await expect(page).toHaveURL(/[?&]project=monorga\b/)
  await expect(page.getByRole('dialog', { name: 'MonOrga' })).toBeVisible()
})

test('"Voir tous les outils" shows the others, their marks behind a skeleton while they load', async ({ page }) => {
  await gotoHydrated(page, '/')
  const section = page.locator('#skills')
  const more = section.getByRole('button', { name: 'Voir tous les outils (55)' })
  await more.scrollIntoViewIfNeeded()
  // The section hydrates at its first focus: once its tooltip shows, its own chunk is there and the marks are not.
  await section.getByRole('button', { name: 'TypeScript' }).focus()
  await expect(page.getByRole('tooltip')).toBeVisible()
  const { promise: held, resolve: release } = Promise.withResolvers<undefined>()
  await page.waitForLoadState('networkidle')
  await page.route('**/_nuxt/*.js', async (route) => {
    await held
    await route.continue()
  })
  await more.click()
  await expect(section.locator('.skill__tile')).toHaveCount(55)
  await expect(section.getByRole('button', { name: 'Python' })).toBeFocused()
  await expect(section.locator('.skill__mark.animate-pulse')).toHaveCount(34)
  release(undefined)
  await expect(section.locator('.skill__mark.animate-pulse')).toHaveCount(0)
  await expect(section.locator('svg.skill__mark')).toHaveCount(54)
  await expect(more).toHaveCount(0)
})
