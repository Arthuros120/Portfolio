import { expect, test, type Page } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 19 / issue 45: the strict CSP of each page blocks nothing the site itself needs, in both themes.
test.use({ locale: 'fr-FR' })

const visits = [
  { name: 'the French home', path: '/' },
  { name: 'the English home', path: '/en' },
  { name: 'a step’s details', path: '/?step=enedis-apprentice' },
  { name: 'a project’s details', path: '/?project=monorga' },
  { name: 'the lightbox', path: '/e2e/projects?project=demo&image=2' },
  { name: 'the legal notice', path: '/mentions-legales' },
]

/**
 * Records every CSP violation the page reports, from its first script on.
 * @param page The Playwright page.
 * @returns The violations seen so far, as `directive: blocked address`.
 */
async function watchViolations(page: Page) {
  const violations: string[] = []
  await page.exposeFunction('reportViolation', (entry: string) => violations.push(entry))
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      (window as unknown as { reportViolation: (entry: string) => void }).reportViolation(`${event.effectiveDirective}: ${event.blockedURI}`)
    })
  })
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Content Security Policy')) violations.push(message.text())
  })
  return violations
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme })
    for (const visit of visits) {
      test(`${visit.name} breaks no rule of its CSP`, async ({ page }) => {
        const violations = await watchViolations(page)
        await gotoHydrated(page, visit.path)
        await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /default-src 'none'/)
        // Let the scene's worker and the idle hydration run.
        await page.waitForTimeout(500)
        expect(violations).toEqual([])
      })
    }
  })
}

test('the 404 and the CV link break no rule of the CSP', async ({ page }) => {
  const violations = await watchViolations(page)
  await page.goto('/404.html')
  await expect(page.getByRole('heading', { level: 1, name: 'Cap perdu' })).toBeVisible()
  await gotoHydrated(page, '/')
  // No link while cv.yaml offers no CV (Spec 16): cv.spec checks that case.
  const cv = page.locator('a[download][href^="/cv/"]')
  if (await cv.count()) {
    const download = page.waitForEvent('download')
    await cv.first().click()
    await download
  }
  expect(violations).toEqual([])
})
