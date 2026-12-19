import { expect, test } from '@playwright/test'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The CV download (#39, Spec 16): a plain link with `download`, in the visitor's language, that leads to a PDF. The
// e2e build puts a stand-in file where cv.yaml points; production requires the real one (content guard).
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const [path, locale] of [['/', 'fr'], ['/en', 'en']] as const) {
    test(`every CV link of ${path} leads to the ${locale} PDF`, async ({ page, request }) => {
      await page.goto(path)
      const links = page.locator(`a[href$="-cv-${locale}.pdf"]`)
      // The hero, the header, the phone menu and the contact card.
      expect(await links.count()).toBeGreaterThanOrEqual(3)
      for (const link of await links.all()) await expect(link).toHaveAttribute('download', `arthur-hamelin-cv-${locale}.pdf`)
      const response = await request.get(await links.first().getAttribute('href') as string)
      expect(response.status()).toBe(200)
      expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-')
    })
  }

  test('the labels say the format', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#contact').getByRole('link', { name: /^Télécharger le CV \(PDF/ })).toBeVisible()
    await expect(page.getByRole('banner').getByRole('link', { name: /^Télécharger le CV \(PDF/ }).first()).toBeAttached()
  })
})
