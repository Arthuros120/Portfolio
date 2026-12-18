import { expect, test } from '@playwright/test'

// Spec 02 / #21: modals follow the query; Back closes and restores scroll and focus; deep links open.
test.use({ locale: 'fr-FR' })

test('opening pushes an entry, Back closes and restores scroll and focus, Forward reopens', async ({ page }) => {
  await page.goto('/e2e/modal')
  const opener = page.getByRole('button', { name: 'Open demo' })
  await opener.scrollIntoViewIfNeeded()
  const scrolled = await page.evaluate(() => window.scrollY)
  await opener.click()
  await expect(page).toHaveURL(/\?project=demo$/)
  const dialog = page.getByRole('dialog', { name: 'Demo project' })
  await expect(dialog).toBeVisible()

  await page.goBack()
  await expect(dialog).toBeHidden()
  await expect(page).not.toHaveURL(/project=/)
  await expect(opener).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(scrolled)

  await page.goForward()
  await expect(dialog).toBeVisible()
})

test('Esc and the close button close it and leave no stuck entry', async ({ page }) => {
  await page.goto('/e2e/modal')
  await page.getByRole('button', { name: 'Open demo' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).not.toHaveURL(/project=/)

  await page.getByRole('button', { name: 'Open demo' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Fermer la fiche' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.goBack()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('a cold deep link opens the modal on load, and closing keeps the page', async ({ page }) => {
  await page.goto('/e2e/modal?project=demo')
  const dialog = page.getByRole('dialog', { name: 'Demo project' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/e2e\/modal$/)
})
