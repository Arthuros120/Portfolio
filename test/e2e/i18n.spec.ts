import { expect, test } from '@playwright/test'

// Spec 11: detection on the first visit to the root only; the visitor's choice always wins.
test.describe('English browser', () => {
  test.use({ locale: 'en-US' })

  test('is sent once to /en, and a switch to French sticks', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)

    await page.getByRole('button', { name: 'Passer en français' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR')

    await page.reload()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR')
    await expect(page).toHaveURL(/\/$/)
  })
})

test.describe('German browser', () => {
  test.use({ locale: 'de-DE' })

  test('falls back to English', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)
  })
})

test.describe('French browser', () => {
  test.use({ locale: 'fr-FR' })

  test('stays on French, and a switch to English sticks', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Switch to English' })).toBeVisible()
    await expect(page).toHaveURL(/\/$/)

    await page.getByRole('button', { name: 'Switch to English' }).click()
    await expect(page).toHaveURL(/\/en$/)
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)
  })
})
