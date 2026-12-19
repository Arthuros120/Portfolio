import { expect, test } from '@playwright/test'

// Spec 15 / issue 41: the in-app 404 in the active language, and the static 500, 403, 503 (and 404) pages per locale.
test.use({ locale: 'fr-FR' })

const pages = [
  { code: 404, fr: 'Cap perdu', en: 'Lost bearings', retry: false },
  { code: 500, fr: 'Avarie à bord', en: 'Damage aboard', retry: true },
  { code: 403, fr: 'Eaux réservées', en: 'Restricted waters', retry: false },
  { code: 503, fr: 'En cale sèche', en: 'In dry dock', retry: true },
] as const

test('the build writes the eight static error pages, self-contained and not indexed', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  for (const entry of pages) {
    for (const lang of ['fr', 'en'] as const) {
      requests.length = 0
      await page.goto(`/errors/${lang}/${entry.code}.html`)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry[lang])
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
      await expect(page.locator('script')).toHaveCount(0)
      await expect(page.locator('.page-band__art')).toBeVisible()
      expect(requests, `${lang} ${entry.code}`).toHaveLength(1)
      await expect(page.getByRole('link', { name: lang === 'fr' ? 'Retour à l’accueil' : 'Back to home' })).toHaveAttribute('href', lang === 'fr' ? '/' : '/en')
      if (entry.retry) await expect(page.locator('.error-page__actions a')).toHaveCount(2)
    }
  }
})

test('the app shows its 404 for an unknown address, with the way home', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.getByRole('heading', { level: 1, name: 'Cap perdu' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Projets' })).toHaveAttribute('href', '/#projects')
  await page.getByRole('main').getByRole('link', { name: 'Retour à l’accueil' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the storm stands still and its bolt stays drawn', async ({ page }) => {
    await page.goto('/errors/fr/500.html')
    const moving = await page.locator('.art-moving').evaluateAll(shapes => shapes.filter(shape => getComputedStyle(shape).animationName !== 'none').length)
    expect(moving).toBe(0)
    await expect(page.locator('.art-bolt').first()).toBeVisible()
  })
})
