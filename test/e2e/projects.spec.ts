import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The projects grid (#32, Spec 05): every project as a card, MonOrga kept with its lock.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every project is readable in the static HTML', async ({ page }) => {
    await page.goto('/')
    const cards = page.locator('ul[aria-labelledby="projects-title"] > li')
    await expect(cards).toHaveCount(5)
    await expect(cards.locator('h3')).toHaveText(['MonOrga', 'Ce portfolio', 'Lifespanning', 'CashBa', 'RunningMap'])
    await expect(cards.first()).toContainText('public restreint')
    await expect(cards.first()).toContainText('40\u202F000 collaborateurs')
  })
})

test('a click anywhere on a card asks for its project', async ({ page }) => {
  await gotoHydrated(page, '/')
  const card = page.locator('ul[aria-labelledby="projects-title"] > li').nth(1)
  await card.scrollIntoViewIfNeeded()
  const box = (await card.boundingBox())!
  // Lower right of the card, away from its title: the whole card takes the click.
  await page.mouse.click(box.x + box.width - 12, box.y + box.height - 8)
  await expect(page).toHaveURL(/[?&]project=portfolio\b/)
})
