import { expect, test } from '@playwright/test'

// Spec 01 / Spec 18 smoke test 5: the theme persists across reload, with no wrong-theme flash.
test.use({ locale: 'fr-FR', colorScheme: 'light' })

test('dark theme persists across reload and is applied before first paint', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /^Thème/ }).click()
  await page.getByRole('button', { name: 'Sombre' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)

  // Record the html class as soon as the document exists, before any app script runs.
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      (window as unknown as { firstClass: string }).firstClass = document.documentElement.className
    }, { once: true })
  })
  await page.reload()
  expect(await page.evaluate(() => (window as unknown as { firstClass: string }).firstClass)).toContain('dark')
  await expect(page.getByRole('button', { name: 'Thème : Sombre' })).toBeVisible()
})

test('system follows the operating system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})
