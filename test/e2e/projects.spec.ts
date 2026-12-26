import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// French, as the visitors the site expects: the root page then needs no redirect.
test.use({ locale: 'fr-FR' })

// The projects grid (#32, Spec 05): the first projects as cards, MonOrga kept with its lock, the others behind
// "Voir tous les projets" (decision 63).
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every project is readable in the static HTML', async ({ page }) => {
    await page.goto('/')
    const cards = page.locator('ul[aria-labelledby="projects-title"] > li')
    await expect(cards.locator('h3')).toHaveText(['MonOrga', 'Ce portfolio'])
    // The others are listed by the noscript element, readable without JavaScript.
    await expect(page.locator('.project-grid__others h3')).toHaveText([
      'Lifespanning', 'Écran CNC', 'CashBah', 'Lexis', 'RunningMap', 'SetAi', 'Kiosque visio', 'Études', 'Personnel',
    ])
    await expect(cards.first()).toContainText('public restreint')
    await expect(cards.first()).toContainText('40\u202F000 collaborateurs')
  })
})

test('"Voir tous les projets" shows the others and moves the focus to the first of them', async ({ page }) => {
  await gotoHydrated(page, '/')
  const cards = page.locator('ul[aria-labelledby="projects-title"] > li')
  await expect(cards).toHaveCount(2)
  await page.getByRole('button', { name: 'Voir tous les projets (11)' }).click()
  await expect(cards).toHaveCount(11)
  await expect(page.getByRole('link', { name: 'Lifespanning' })).toBeFocused()
  await expect(page.getByRole('button', { name: /Voir tous les projets/ })).toHaveCount(0)
})

test('the grid opens from the height it had: the sections below never jump', async ({ page }) => {
  await gotoHydrated(page, '/')
  await page.evaluate(() => {
    const counter = window as unknown as { shifts: number }
    counter.shifts = 0
    // Chromium only: the other engines do not know this type, and ignore it.
    new PerformanceObserver(list => list.getEntries().forEach((entry) => {
      const shift = entry as unknown as { hadRecentInput: boolean, value: number }
      if (!shift.hadRecentInput) counter.shifts += shift.value
    })).observe({ type: 'layout-shift' })
  })
  const button = page.getByRole('button', { name: /Voir tous les projets/ })
  await button.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => ({ scroll: scrollY, next: document.querySelector('#skills')!.getBoundingClientRect().y }))
  await button.click()
  await expect(page.locator('.project-card--new')).toHaveCount(9)
  const grid = page.locator('.project-grid__cards')
  await grid.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)))
  const after = await page.evaluate(() => ({ scroll: scrollY, next: document.querySelector('#skills')!.getBoundingClientRect().y, shifts: (window as unknown as { shifts: number }).shifts }))
  expect(after.scroll).toBe(before.scroll)
  expect(after.next).toBeGreaterThan(before.next + 500)
  expect(after.shifts).toBeLessThan(0.001)
})

test('the first frame of the opening leaves the page as it was', async ({ page }) => {
  await gotoHydrated(page, '/')
  const moved = await page.getByRole('button', { name: /Voir tous les projets/ }).evaluate(async (button: HTMLButtonElement) => {
    const next = document.querySelector('#skills')!
    const before = next.getBoundingClientRect().y
    const grid = document.querySelector('.project-grid__cards')!
    // The section comes to life when the browser is idle: a press made before that is lost, and made again. The button
    // leaves the page once it has worked.
    while (grid.getAnimations().length === 0) {
      if (button.isConnected) button.click()
      await new Promise(resolve => setTimeout(resolve))
    }
    for (const animation of grid.getAnimations()) {
      animation.pause()
      animation.currentTime = 0
    }
    return next.getBoundingClientRect().y - before
  })
  expect(Math.abs(moved)).toBeLessThan(2)
})

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('every project is in place at once, with the focus on the first new one', async ({ page }) => {
    await gotoHydrated(page, '/')
    await page.getByRole('button', { name: /Voir tous les projets/ }).click()
    await expect(page.getByRole('link', { name: 'Lifespanning' })).toBeFocused()
    await expect(page.locator('.project-card--new')).toHaveCount(0)
    expect(await page.locator('.project-grid__cards').evaluate(grid => grid.getAnimations().length)).toBe(0)
  })
})

test('a card shows its project\'s capture, MonOrga and a project without media keep their drawing', async ({ page }) => {
  await gotoHydrated(page, '/')
  await page.getByRole('button', { name: /Voir tous les projets/ }).click()
  const cards = page.locator('ul[aria-labelledby="projects-title"] > li')
  await expect(cards.nth(0).locator('.project-card__capture')).toHaveCount(0)
  await expect(cards.nth(1).locator('.project-card__capture')).toHaveCount(0)
  // CashBah opens on its video: the card shows the video's poster, loaded once it scrolls into view.
  const cashba = cards.filter({ hasText: 'CashBah' }).locator('.project-card__capture')
  // Its small copy on a 1x screen, the full file on a 2x one (decision 83).
  await expect(cashba).toHaveAttribute('src', '/projects/cashba/tour-poster.thumb.webp')
  await expect(cashba).toHaveAttribute('srcset', '/projects/cashba/tour-poster.thumb.webp 1x, /projects/cashba/tour-poster.webp 2x')
  await cashba.scrollIntoViewIfNeeded()
  await expect.poll(() => cashba.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
})

test('a deep link to a hidden project shows them all', async ({ page }) => {
  await gotoHydrated(page, '/?project=runningmap')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('ul[aria-labelledby="projects-title"] > li')).toHaveCount(11)
  // Shown without the movement.
  await expect(page.locator('.project-card--new')).toHaveCount(0)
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

// The project details (#33, Spec 05 and 02): rich text, the link to the step, a bento whose tiles open the lightbox.
test('a card opens its project, with the description as rich text and a link to its step', async ({ page }) => {
  await gotoHydrated(page, '/')
  await page.getByRole('link', { name: 'MonOrga' }).click()
  const dialog = page.getByRole('dialog', { name: 'MonOrga' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('ul li', { hasText: 'Accompagnement des utilisateurs' })).toHaveCount(1)
  await expect(dialog).toContainText('uniquement des illustrations')
  await dialog.getByRole('link', { name: /Voir l’étape «.Enedis.»/ }).click()
  await expect(page).toHaveURL(/[?&]step=enedis-apprentice\b/)
  await expect(page.getByRole('dialog', { name: 'Apprenti Ingénieur Logiciel Data IA' })).toBeVisible()
})

test('a deep link opens the lightbox above its project, and Esc closes the lightbox first', async ({ page }) => {
  await gotoHydrated(page, '/e2e/projects?project=demo&image=2')
  const viewer = page.getByRole('dialog', { name: 'Visionneuse' })
  await expect(viewer).toBeVisible()
  await expect(viewer).toContainText('2 sur 3')
  await expect(viewer.locator('video')).toHaveAttribute('preload', 'none')
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(page).toHaveURL(/\?project=demo$/)
  await expect(page.getByRole('dialog', { name: 'Demo project' })).toBeVisible()
})

test('a tile opens the lightbox, the arrows go through the media, Back closes the lightbox then the project', async ({ page }) => {
  await gotoHydrated(page, '/e2e/projects')
  await page.getByRole('button', { name: 'Open demo' }).click()
  await page.getByRole('link', { name: /Agrandir l’image.: First picture/ }).click()
  const viewer = page.getByRole('dialog', { name: 'Visionneuse' })
  await expect(viewer).toContainText('1 sur 3')
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/image=2$/)
  await viewer.getByRole('button', { name: 'Précédent' }).click()
  await expect(viewer).toContainText('1 sur 3')
  await page.goBack()
  await expect(viewer).toBeHidden()
  await expect(page.getByRole('dialog', { name: 'Demo project' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toBeHidden()
})
