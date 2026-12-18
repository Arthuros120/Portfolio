import { expect, test } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// The boat scene's engine (#80): a canvas that draws, and one interaction for one step (Spec 04).
test('the scene draws on its canvas, hidden from assistive technology', async ({ page }) => {
  await gotoHydrated(page, '/')
  const canvas = page.locator('.path-scene canvas')
  await expect(canvas).toHaveAttribute('aria-hidden', 'true')
  // The worker owns the canvas's context: the page copies what it shows into a probe canvas to read a pixel.
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
    const probe = document.createElement('canvas')
    probe.width = element.width
    probe.height = element.height
    const context = probe.getContext('2d')!
    context.drawImage(element, 0, 0)
    return context.getImageData(element.width / 2, element.height - 4, 1, 1).data[3]
  })).toBe(255)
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
  await expect(page.locator('.hero-actions a')).toHaveCount(3)
  await expect.poll(() => scene.locator('canvas').evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300)
  const sail = page.getByRole('button', { name: /^(Naviguer|Sail)$/ })
  await sail.focus()
  await page.keyboard.press('Enter')
  await expect(scene).toHaveAttribute('data-position', '1', { timeout: 20000 })
  // Gone by mid-crossing: out of the tab order, and the focus is not lost.
  await expect(sail).toBeHidden()
  await expect(scene).toBeFocused()
})
