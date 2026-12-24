import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { parse } from 'yaml'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The CV download (#39, Spec 16): a plain link with `download`, in the visitor's language, that leads to a PDF. The
// e2e build puts a stand-in file where cv.yaml points; production requires the real one (content guard). While
// cv.yaml says `offered: false` (Arthur, 2026-12-24), the site offers no CV at all and serves no PDF.
const offered = parse(readFileSync(new URL('../../content/cv.yaml', import.meta.url), 'utf8')).offered !== false

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const [path, locale] of [['/', 'fr'], ['/en', 'en']] as const) {
    test(`every CV link of ${path} leads to the ${locale} PDF, or none is shown while no CV is offered`, async ({ page, request }) => {
      await page.goto(path)
      const links = page.locator(`a[href$="-cv-${locale}.pdf"]`)
      if (!offered) {
        await expect(page.locator('a[href^="/cv/"]')).toHaveCount(0)
        expect((await request.get(`/cv/arthur-hamelin-cv-${locale}.pdf`)).status()).toBe(404)
        return
      }
      // The hero, the header, the phone menu and the contact card.
      expect(await links.count()).toBeGreaterThanOrEqual(3)
      for (const link of await links.all()) await expect(link).toHaveAttribute('download', `arthur-hamelin-cv-${locale}.pdf`)
      const response = await request.get(await links.first().getAttribute('href') as string)
      expect(response.status()).toBe(200)
      expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-')
    })
  }

  test('the labels say the format, while a CV is offered', async ({ page }) => {
    await page.goto('/')
    const contact = page.locator('#contact').getByRole('link', { name: /^Télécharger le CV \(PDF/ })
    if (!offered) {
      await expect(contact).toHaveCount(0)
      return
    }
    await expect(contact).toBeVisible()
    await expect(page.getByRole('banner').getByRole('link', { name: /^Télécharger le CV \(PDF/ }).first()).toBeAttached()
  })
})
