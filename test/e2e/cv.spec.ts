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
    // The scene lets the pointer through, except on what the hero names: a real click proves the list is one of them.
    await page.locator('.hero-actions summary').click()
    await expect(page.locator('.hero-actions details a[download]')).toHaveCount(3)
    await expect(page.getByRole('banner').getByRole('link', { name: /^Télécharger le CV \(PDF/ }).first()).toBeAttached()
  })
})

test.describe('the other formats', () => {
  test('are plain links in a list that works without JavaScript', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, locale: 'fr-FR' })
    await page.goto('/e2e/cv')
    await expect(page.getByRole('link', { name: /Version ATS/ })).toHaveCount(0)
    await page.getByText('Autres formats').click()
    await expect(page.locator('details a[download]')).toHaveCount(3)
    await expect(page.getByRole('link', { name: /Version ATS, une page/ })).toBeVisible()
    await page.close()
  })

  test('close with Escape, which hands the focus back, and with a click elsewhere', async ({ page }) => {
    await page.goto('/e2e/cv')
    const list = page.locator('details ul')
    const button = page.locator('summary')
    await expect(async () => {
      await button.focus()
      await page.keyboard.press('Enter')
      await expect(list).toBeVisible({ timeout: 500 })
      await page.keyboard.press('Tab')
      await page.keyboard.press('Escape')
      await expect(list).toBeHidden({ timeout: 500 })
    }).toPass()
    await expect(button).toBeFocused()
    await button.click()
    await expect(list).toBeVisible()
    await page.mouse.click(5, 400)
    await expect(list).toBeHidden()
  })
})
