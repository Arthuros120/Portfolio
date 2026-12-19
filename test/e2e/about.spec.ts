import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The about section (#35, Spec 08): photo carousel, a few lines, five interest cards, the DJ card linking to its step.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the cards and the DJ links are readable in the static HTML', async ({ page }) => {
    await page.goto('/')
    const section = page.locator('#about')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('En dehors du code et de la gestion de projet')
    await expect(section.locator('h3')).toHaveText(['Voile', 'Sports de combat', 'Escalade', 'Entrepreneuriat', 'Aux platines'])
    await expect(section.getByRole('link', { name: 'Voir cette étape dans le parcours' })).toHaveAttribute('href', /[?&]step=dj\b/)
    await expect(section.getByRole('link', { name: /^Instagram.: @la_couleuvre_night ?, nouvel onglet$/ })).toHaveAttribute('target', '_blank')
  })
})

test('the carousel moves with its buttons and tells its position', async ({ page }) => {
  await gotoHydrated(page, '/')
  const carousel = page.locator('#about').getByRole('group', { name: 'Photos d’Arthur' })
  const next = carousel.getByRole('button', { name: 'Photo suivante' })
  const previous = carousel.getByRole('button', { name: 'Photo précédente' })
  const count = carousel.locator('.carousel__count')
  await next.scrollIntoViewIfNeeded()
  await expect(count).toContainText('1 / 3')
  await expect(previous).toHaveAttribute('aria-disabled', 'true')
  await next.focus()
  await page.keyboard.press('Enter')
  await expect(count).toContainText('2 / 3')
  await page.keyboard.press('Enter')
  await expect(count).toContainText('3 / 3')
  await expect(next).toHaveAttribute('aria-disabled', 'true')
  await previous.click()
  await expect(count).toContainText('2 / 3')
})

test('the DJ card opens its step of the path', async ({ page }) => {
  await gotoHydrated(page, '/')
  const link = page.locator('#about').getByRole('link', { name: 'Voir cette étape dans le parcours' })
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL(/[?&]step=dj\b/)
  await expect(page.getByRole('dialog')).toBeVisible()
})
