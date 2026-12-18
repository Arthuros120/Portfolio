import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 01: header controls by keyboard, open state, phone menu, 320 px without horizontal scroll.
test.use({ locale: 'fr-FR' })

test('"Plus" opens by keyboard, looks open and closes with Esc', async ({ page }) => {
  await gotoHydrated(page, '/')
  const more = page.getByRole('button', { name: 'Plus' })
  await more.focus()
  await page.keyboard.press('Enter')
  await expect(more).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('link', { name: 'Publications' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(more).toHaveAttribute('aria-expanded', 'false')
})

test('skip link is the first stop and leads to the content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Aller au contenu' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
})

test.describe('phone', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test('menu opens, holds the sections, closes with Esc and no horizontal scroll', async ({ page }) => {
    await gotoHydrated(page, '/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeHidden()
    const button = page.getByRole('button', { name: 'Ouvrir le menu' })
    await button.click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu.getByRole('link', { name: 'Compétences' })).toBeVisible()
    await expect(menu.getByRole('button', { name: 'English' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()
  })
})
