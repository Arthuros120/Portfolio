import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The recommendations section (#36, Spec 20). The real content has none yet (each author's consent first), so the
// home page must show neither the section nor its menu link; the fixture carries fake ones.
test('without any recommendation, the section and its menu link are left out', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#recommendations')).toHaveCount(0)
  await expect(page.locator('a[href="#recommendations"]')).toHaveCount(0)
  expect(await page.content()).not.toContain('consent')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('each card is a figure with its words, who says them and the way back to the step', async ({ page }) => {
    await page.goto('/e2e/recommendations')
    const section = page.locator('#recommendations')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Paroles d’équipage')
    const figures = section.locator('figure')
    await expect(figures).toHaveCount(3)
    await expect(figures.nth(0).locator('blockquote')).toHaveText(/Première citation de test/)
    await expect(figures.nth(1)).toContainText('Lettre de recommandation')
    await expect(section.getByRole('link', { name: 'Lettre sur demande' })).toHaveAttribute('href', /#contact$/)
    // An author who signs by role alone shows the role once, and a quote in another language says so.
    await expect(figures.nth(2).locator('figcaption')).toHaveText('Responsable de rayon')
    await expect(figures.nth(2).locator('blockquote')).toHaveAttribute('lang', 'en')
    await expect(section.getByRole('link', { name: /^Voir l’étape .*Emploi.*$/ })).toHaveCount(2)
  })
})

test('a card leads back to its step', async ({ page }) => {
  await gotoHydrated(page, '/e2e/recommendations')
  await page.getByRole('link', { name: /^Voir l’étape .*Job de test.*$/ }).click()
  await expect(page).toHaveURL(/[?&]step=fixture-buoy\b/)
})
