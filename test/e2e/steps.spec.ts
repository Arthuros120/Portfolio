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
  await card.scrollIntoViewIfNeeded()
  const box = (await card.boundingBox())!
  // Lower left of the card, away from its title: the whole card takes the click.
  await page.mouse.click(box.x + 12, box.y + box.height - 8)
  await expect(page).toHaveURL(/[?&]step=jules-and-john\b/)
  await expect(page.locator('.path-scene')).toHaveAttribute('data-position', '0')
})

// The step details (#29, Spec 02 and 04): a readable URL opens them, Back closes them.
test('a deep link opens the step details, and Back after a card closes them', async ({ page }) => {
  await gotoHydrated(page, '/?step=enedis-apprentice')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText('Recueil et analyse des besoins')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page).not.toHaveURL(/step=/)
  await page.locator('ol[aria-labelledby="steps-title"] > li').first().locator('h3 a').click()
  await expect(dialog).toBeVisible()
  await page.goBack()
  await expect(dialog).toBeHidden()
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
