import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// The boat scene's engine (#80): a canvas that draws, and one interaction for one step (Spec 04).
test('the scene draws on its canvas, hidden from assistive technology', async ({ page }) => {
  await gotoHydrated(page, '/')
  const canvas = page.locator('.path-scene canvas')
  await expect(canvas).toHaveAttribute('aria-hidden', 'true')
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
    const pixel = element.getContext('2d')!.getImageData(element.width / 2, element.height - 4, 1, 1).data
    return pixel[3]
  })).toBe(255)
})

test('one click behind the boat sails exactly one step, however many clicks follow', async ({ page }) => {
  await gotoHydrated(page, '/')
  const scene = page.locator('.path-scene')
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  const box = (await scene.boundingBox())!
  for (let click = 0; click < 3; click++) await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.5)
  await expect(scene).toHaveAttribute('data-busy', 'true')
  // Frames are capped at 50 ms of simulated time, so a slow software-rendered browser in CI takes longer than 1.7 s.
  await expect(scene).toHaveAttribute('data-busy', 'false', { timeout: 20000 })
  await expect(scene).toHaveAttribute('data-position', '1')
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
