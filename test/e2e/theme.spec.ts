import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 01 / Spec 18 smoke test 5: the theme persists across reload, with no wrong-theme flash.
test.use({ locale: 'fr-FR', colorScheme: 'light' })

test('dark theme persists across reload and is applied before first paint', async ({ page }) => {
  await gotoHydrated(page, '/')
  await page.getByRole('button', { name: /^Thème/ }).click()
  await page.getByRole('button', { name: 'Sombre' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  // The class changes before the choice is written: reloading in between tested nothing but the race.
  await expect.poll(() => page.evaluate(() => localStorage.getItem('nuxt-color-mode'))).toBe('dark')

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
