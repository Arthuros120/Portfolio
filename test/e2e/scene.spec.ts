import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// The boat scene's engine (#80): a canvas that draws, and one interaction for one step (Spec 04).
test('the scene draws on its canvas, hidden from assistive technology', async ({ page }) => {
  await gotoHydrated(page, '/')
  const canvas = page.locator('.path-scene canvas')
  await expect(canvas).toHaveAttribute('aria-hidden', 'true')
  // The worker owns the canvas's context: the page copies what it shows into a probe canvas to read a pixel.
  // The scene starts once the page is idle, and WebKit hands the worker's frame to the page a read late: a slow
  // software-rendered browser in CI needs more than the default 5 s on the first, cold page of the run.
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
    const probe = document.createElement('canvas')
    probe.width = element.width
    probe.height = element.height
    const context = probe.getContext('2d')!
    context.drawImage(element, 0, 0)
    return context.getImageData(element.width / 2, element.height - 4, 1, 1).data[3]
  }), { timeout: 20000 }).toBe(255)
})

test('one click behind the boat sails exactly one step, however many clicks follow', async ({ page }) => {
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  const box = (await scene.boundingBox())!
  for (let click = 0; click < 3; click++) await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.5)
  await expect(scene).toHaveAttribute('data-busy', 'true')
  // Frames count at most 100 ms, so a slow software-rendered browser in CI takes longer than the 1.7 s crossing.
  await expect(scene).toHaveAttribute('data-busy', 'false', { timeout: 20000 })
  await expect(scene).toHaveAttribute('data-position', '1')
})

// The words of the demonstration (Spec 03): they leave with it, as soon as the visitor uses the scene.
test('the demonstration says where the wind rises, until the scene is used', async ({ page }) => {
  // It starts after a few seconds of the scene's own time, which counts at most 100 ms a frame: under two frames a
  // second, as WebKit draws in CI, that is more than twenty seconds.
  test.slow()
  await gotoHydrated(page, '/')
  const hint = page.locator('.path-scene__hint')
  await expect(hint).toHaveText('The wind rises where you click.', { timeout: 60000 })
  await page.getByRole('button', { name: 'Sail', exact: true }).click()
  await expect(hint).toHaveCount(0, { timeout: 20000 })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('a step changes at once', async ({ page }) => {
    await gotoHydrated(page, '/')
    const scene = page.locator('.path-scene')
    await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
    const box = (await scene.boundingBox())!
    await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.5)
    await expect(scene).toHaveAttribute('data-position', '1')
    await expect(scene).toHaveAttribute('data-busy', 'false')
  })
})

// The hero's layer (#25, Specs 03 and 04): identity and actions in the HTML, the sail control under the boat.
test('the sail control leaves the departure port, and the port layer goes with it', async ({ page }) => {
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // Projects and contact; the CV link joins them only while cv.yaml offers one (Spec 16, cv.spec).
  await expect(page.locator('.hero-actions a:not([href^="/cv/"])')).toHaveCount(2)
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  const sail = page.getByRole('button', { name: /^(Naviguer|Sail)$/ })
  await sail.focus()
  await page.keyboard.press('Enter')
  await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
  // Gone by mid-crossing: out of the tab order, and the focus passes to the next arrow.
  await expect(sail).toBeHidden()
  await expect(page.getByRole('button', { name: /^(Étape suivante|Next step)$/ })).toBeFocused()
})

// Navigation by keyboard (#26, Spec 04): one press, one step, announced; back at the port the focus returns.
test('the arrows move one step by keyboard, announce it, and hand the focus back at the port', async ({ page }) => {
  // Two crossings at up to 20 s each: the engine counts at most 100 ms per frame (engine.ts), so where WebKit draws
  // slowly on CI they no longer fit the default 30 s.
  test.slow()
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  await page.getByRole('button', { name: /^(Naviguer|Sail)$/ }).focus()
  await page.keyboard.press('Enter')
  await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
  await expect(scene).toHaveAttribute('data-busy', 'false', { timeout: 20000 })
  await expect(scene.locator('[aria-live]')).toContainText(/1/)
  const previous = page.getByRole('button', { name: /^(Étape précédente|Previous step)$/ })
  await previous.focus()
  await page.keyboard.press('Enter')
  await expect(scene).toHaveAttribute('data-position', '0', { timeout: 20000 })
  await expect(page.getByRole('button', { name: /^(Naviguer|Sail)$/ })).toBeFocused({ timeout: 20000 })
})

// The mini-map (#27, Spec 04): hidden while moored, every stop a named button, a long hop in one go.
test('the mini-map sails straight to a stop, by keyboard', async ({ page }) => {
  // The hop passes twelve stops. A slow frame counts 100 ms at most (app/scene/engine/engine.ts), so on the CI's WebKit,
  // which draws a few frames a second, the crossing takes several times its real duration: the CI logs show the boat
  // still passing stop after stop when the default 30 s ran out.
  test.setTimeout(90_000)
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  const map = page.getByRole('navigation', { name: /^(Mini-carte du parcours|Mini-map of the path)$/ })
  await expect(map).toBeHidden()
  await page.getByRole('button', { name: /^(Naviguer|Sail)$/ }).click()
  await expect(scene).toHaveAttribute('data-busy', 'false', { timeout: 20000 })
  await expect(map).toBeVisible()
  const stops = map.getByRole('button')
  const last = (await stops.count()) - 1
  await stops.nth(last).focus()
  await page.keyboard.press('Enter')
  await expect(scene).toHaveAttribute('data-position', String(last), { timeout: 60_000 })
  await expect(stops.nth(last)).toHaveAttribute('aria-current', 'step')
})

// Same metaphor on every width (#31, Spec 04): at 320 px the scene and its text fit, nothing scrolls sideways, and the
// step text stays above the scene.
test.describe('on a 320 px phone', () => {
  test.use({ viewport: { width: 320, height: 640 }, locale: 'fr-FR' })

  test('the scene fits the width, its step text above the picture', async ({ page }) => {
    await gotoHydrated(page, '/')
    const scene = page.locator('.path-scene')
    await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width), { timeout: 20000 }).toBeGreaterThan(300)
    await page.getByRole('button', { name: 'Naviguer' }).click()
    await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    // The text slides in by half a rem as it arrives: measure once it has settled. The words themselves are measured:
    // as on the board, the empty bottom of the last link's 44 px target may reach over the sky.
    await expect.poll(() => scene.evaluate((element) => {
      const words = document.createRange()
      words.selectNodeContents(element.querySelector('.step-text__more')!)
      const zone = element.querySelector('.path-scene__text-zone')!.getBoundingClientRect()
      return Math.round(zone.bottom - words.getBoundingClientRect().bottom)
    })).toBeGreaterThanOrEqual(0)
  })
})
