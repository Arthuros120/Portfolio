import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 11: detection on the first visit to the root only; the visitor's choice always wins.
test.describe('English browser', () => {
  test.use({ locale: 'en-US' })

  test('is sent once to /en, and a switch to French sticks', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)

    await page.getByRole('link', { name: 'Français' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR')

    await page.reload()
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR')
    await expect(page).toHaveURL(/\/$/)
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })

    test('the link leads to French and back', async ({ page }) => {
      await page.goto('/en')
      await page.getByRole('link', { name: 'Français' }).click()
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR')
      await page.getByRole('link', { name: 'English' }).click()
      await expect(page).toHaveURL(/\/en$/)
    })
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
    await expect(page.getByRole('link', { name: 'English' })).toBeVisible()
    await expect(page).toHaveURL(/\/$/)

    await page.getByRole('link', { name: 'English' }).click()
    await expect(page).toHaveURL(/\/en$/)
    await page.goto('/')
    await expect(page).toHaveURL(/\/en$/)
  })

  test('the control marks the language read, and keeps the open window in the other one', async ({ page }) => {
    await gotoHydrated(page, '/?step=enedis-apprentice#path')
    const link = page.locator('.lang-switch a')
    await expect(link).toHaveAttribute('href', '/en?step=enedis-apprentice#path')
    await expect(link).toHaveAttribute('hreflang', 'en')
    await expect(page.locator('.lang-switch [aria-current=true]')).toContainText('Français')
    // The window covers the header: the link is followed by its address, as in a new tab.
    await link.evaluate((element: HTMLElement) => element.click())
    await expect(page).toHaveURL(/\/en\?step=enedis-apprentice#path$/)
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    expect((await page.context().cookies()).find(cookie => cookie.name === 'lang')?.value).toBe('en')
  })

  for (const { size, width } of [{ size: 0, width: 1200 }, { size: 1, width: 1350 }, { size: 2, width: 1500 }]) {
    for (const path of ['/', '/en']) {
      test(`the header holds on one line at ${width} px, text size ${size}, on ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.addInitScript(value => localStorage.setItem('a11y', JSON.stringify({ dys: false, size: value, hc: false, rm: null })), size)
        await gotoHydrated(page, path)
        const link = (await page.locator('.lang-switch a').boundingBox())!
        const name = (await page.locator('.site-header a').first().boundingBox())!
        expect(Math.abs(link.y + link.height / 2 - name.y - name.height / 2)).toBeLessThan(6)
      })
    }
  }
})
