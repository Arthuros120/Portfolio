import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The posts section (#37, Spec 10). The real content has no post yet, so the home page must show neither the section
// nor its menu link; the fixture carries fake ones.
test('without any post, the section and its menu link are left out', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#posts')).toHaveCount(0)
  await expect(page.locator('a[href="#posts"]')).toHaveCount(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the pinned posts, then the three latest others, each one once', async ({ page }) => {
    await page.goto('/e2e/posts')
    const section = page.locator('#posts')
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Carnet de bord')
    const pinned = section.locator('ul > li')
    await expect(pinned).toHaveCount(2)
    await expect(pinned.nth(0)).toContainText('Épinglé')
    await expect(pinned.nth(0)).toContainText('1 décembre 2026')
    await expect(pinned.nth(0).locator('img')).toHaveCount(1)
    const recent = section.locator('ol > li')
    await expect(recent).toHaveCount(3)
    await expect(recent.locator('h4')).toHaveText([/^Recent one \(fr\),/, /^Recent two \(fr\),/, /^Recent three \(fr\),/])
    await expect(section).not.toContainText('Oldest')
    // Each post is one link, which leaves the site in a new tab and says so.
    const links = section.getByRole('link')
    await expect(links).toHaveCount(5)
    await expect(links.first()).toHaveAccessibleName(/^Pinned new \(fr\) ?, lire sur LinkedIn, nouvel onglet$/)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  })
})

test('nothing is loaded from LinkedIn, and a click anywhere on a card opens its post', async ({ page, context }) => {
  const social: string[] = []
  context.on('request', request => /linkedin\.com|licdn\.com/.test(request.url()) && social.push(request.url()))
  // The post itself is not loaded during the test: the request that opens it is enough.
  await context.route(/linkedin\.com/, route => route.abort())
  await gotoHydrated(page, '/e2e/posts')
  expect(social).toEqual([])
  const opened = page.waitForEvent('popup')
  // The link's box covers the card, so the click goes to the point of the excerpt, not to the excerpt itself.
  const excerpt = await page.locator('#posts ul > li').first().locator('p', { hasText: 'Pinned excerpt' }).boundingBox()
  await page.mouse.click(excerpt!.x + 10, excerpt!.y + excerpt!.height / 2)
  const popup = await opened
  await expect.poll(() => social).toEqual(['https://www.linkedin.com/posts/fixture-pinned-new'])
  await popup.close()
})
