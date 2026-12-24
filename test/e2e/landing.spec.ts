import { expect, test } from '@playwright/test'

for (const { path, lang, locale } of [{ path: '/', lang: 'fr-FR', locale: 'fr-FR' }, { path: '/en', lang: 'en', locale: 'en-US' }]) {
  test.describe(path, () => {
    test.use({ locale })

    test(`landing renders in ${lang} with no console error`, async ({ page }) => {
      const errors: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text())
      })
      page.on('pageerror', error => errors.push(error.message))

      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arthur Hamelin')
      expect(errors).toEqual([])
    })
  })
}
