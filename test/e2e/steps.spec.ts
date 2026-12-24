import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The step list under the scene (#28, Spec 04 and 06): one card per visible step, then the port to come.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every step is readable in the static HTML', async ({ page }) => {
    await page.goto('/')
    const cards = page.locator('ol[aria-labelledby="steps-title"] > li')
    // The eleven steps of path.yaml, then the port to come.
    await expect(cards).toHaveCount(12)
    await expect(cards.first().locator('h3')).toHaveText('Emploi étudiant en restauration rapide')
    await expect(cards.first()).toContainText('Jules & John')
    await expect(cards.last().locator('a[href="#contact"]')).toBeVisible()
  })
})

test('a click anywhere on a card opens its step, and the boat stays at the port', async ({ page }) => {
  await gotoHydrated(page, '/')
  const card = page.locator('ol[aria-labelledby="steps-title"] > li').first()
  // At the top of the window: lower down, the cookie notice of a first visit can cover the card's lower left corner.
  await card.evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
  const box = (await card.boundingBox())!
  // Lower left of the card, away from its title: the whole card takes the click.
  await page.mouse.click(box.x + 12, box.y + box.height - 8)
  await expect(page).toHaveURL(/[?&]step=jules-and-john\b/)
  await expect(page.locator('.path-scene')).toHaveAttribute('data-position', '0')
})

// The step details (#29, Spec 02 and 04): a readable URL opens them, Back closes them.
test('a deep link opens the step details, and Back after a card closes them', async ({ page }) => {
  // WebKit draws few frames on CI, with the scene beside it: a closing animation of 200 ms took over 5 s there, on dev too.
  test.setTimeout(90_000)
  const closing = { timeout: 25_000 }
  await gotoHydrated(page, '/?step=enedis-apprentice')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Recueil et analyse des besoins')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden(closing)
  await expect(page).not.toHaveURL(/step=/)
  await page.locator('ol[aria-labelledby="steps-title"] > li').first().locator('h3 a').click()
  await expect(dialog).toBeVisible()
  // The dialog can show before the address changes: going Back sooner left the first step's entry and reopened it
  // (WebKit on CI).
  await expect(page).toHaveURL(/[?&]step=/)
  await page.goBack()
  await expect(dialog).toBeHidden(closing)
  await expect(page).not.toHaveURL(/step=/)
})

test('an unknown step opens nothing', async ({ page }) => {
  await gotoHydrated(page, '/?step=nowhere')
  await expect(page.locator('ol[aria-labelledby="steps-title"]')).toBeVisible()
  await expect(page).not.toHaveURL(/step=/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

// The step text beside the boat (#101, Spec 04): it names the step the boat has reached and opens its details.
test('the step text follows the boat and opens the step details', async ({ page }) => {
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width), { timeout: 20000 }).toBeGreaterThan(300)
  await page.getByRole('button', { name: 'Naviguer' }).click()
  await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
  const text = scene.locator('.step-text')
  await expect(text).toContainText('étape 1 sur 11')
  await text.getByRole('link', { name: /En savoir plus/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page).toHaveURL(/step=jules-and-john\b/)
})

// The recommendation bubbles (#30, Spec 20), on a fixture path: two speakers at a port, one at a buoy.
test('the people of a step speak in bubbles, by keyboard too', async ({ page }) => {
  // Two crossings: WebKit on a CI runner takes up to 20 s for one, more than the default 30 s for the whole test.
  test.setTimeout(75000)
  await gotoHydrated(page, '/e2e/bubbles')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width), { timeout: 20000 }).toBeGreaterThan(300)
  await page.getByRole('button', { name: 'Naviguer' }).click()
  await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
  await expect(scene.locator('[aria-live]')).toContainText('2 recommandations')
  const bubbles = page.getByRole('button', { name: /^Recommandation de/ })
  await expect(bubbles).toHaveCount(2, { timeout: 10000 })
  await bubbles.first().hover()
  await expect(bubbles.first()).toContainText('Cliquez')
  await bubbles.first().focus()
  await page.keyboard.press('Enter')
  await expect(scene.locator('blockquote')).toContainText('Première citation de test.')
  // The open bubble replaces its speaker's small one; Escape gives the focus back to it.
  await expect(bubbles).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(scene.locator('blockquote')).toHaveCount(0)
  await expect(bubbles).toHaveCount(2)
  await expect(bubbles.first()).toBeFocused()
  // The buoy that follows: one character clinging to it.
  await page.getByRole('button', { name: 'Étape suivante' }).click()
  await expect(scene).toHaveAttribute('data-position', '2', { timeout: 20000 })
  await expect(bubbles).toHaveCount(1, { timeout: 10000 })
})
