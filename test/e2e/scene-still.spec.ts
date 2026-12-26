import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

// The still scene (Spec 24, issue 258): the port and the moored boat in the first HTML, until the engine draws them.

/** The left and right ends of the jib on each line of the picture. */
type Jib = ([number, number] | null)[]

/**
 * Keeps the engine from starting, as an error or a very slow network would.
 * @param page The page, before it opens.
 */
async function holdEngine(page: Page) {
  await page.route(/worker[^/]*\.js/, route => route.abort())
}

/**
 * Finds the jib in the picture of the scene: above the sea, its colour is no other thing's at day.
 * @param page The page.
 * @returns Where the jib starts and ends on each line of pixels above the sea, null where there is none.
 */
async function findJib(page: Page): Promise<Jib> {
  const horizon = await page.locator('.path-scene').evaluate((scene) => {
    const top = document.querySelector('.path-scene__text-zone')!.clientHeight || 6.5 * 16
    return Math.floor(top + (scene.clientHeight - top) * 0.49)
  })
  const image = await page.locator('.path-scene').screenshot({ scale: 'css' })
  return page.evaluate(async ({ source, horizon }) => {
    const picture = new Image()
    picture.src = source
    await picture.decode()
    const { width, height } = picture
    const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!
    context.drawImage(picture, 0, 0)
    const { data } = context.getImageData(0, 0, width, height)
    const jib = getComputedStyle(document.documentElement).getPropertyValue('--scene-day-jib').trim().slice(1)
    const channels = [0, 2, 4].map(start => Number.parseInt(jib.slice(start, start + 2), 16))
    const lines: ([number, number] | null)[] = []
    for (let line = 0; line < horizon; line++) {
      const across = [...Array(width).keys()].filter((column) => {
        const start = (line * width + column) * 4
        // On a high-density screen the picture is reduced, which moves its colours a little.
        return channels.every((channel, index) => Math.abs(data[start + index]! - channel) <= 4)
      })
      lines.push(across.length ? [across[0]!, across.at(-1)!] : null)
    }
    return lines
  }, { source: `data:image/png;base64,${image.toString('base64')}`, horizon })
}

/**
 * How far one jib must move to lie over the other, by trying every move of a few pixels: its top is so thin that where
 * it starts depends on how each renderer smooths it.
 * @param still The jib of the still scene, from findJib.
 * @param drawn The jib of the engine.
 * @returns The move across and down, in pixels.
 */
function moveBetween(still: Jib, drawn: Jib): [number, number] {
  let best: [number, number] = [0, 0]
  let least = Infinity
  for (let down = -5; down <= 5; down++) {
    for (let across = -5; across <= 5; across++) {
      const lines = still.flatMap((ends, line) => {
        const other = drawn[line + down]
        return ends && other ? [Math.abs(ends[0] + across - other[0]) + Math.abs(ends[1] + across - other[1])] : []
      })
      const gap = lines.reduce((sum, line) => sum + line, 0) / lines.length
      // Of two equal moves, the shorter one.
      const cost = gap + (Math.abs(down) + Math.abs(across)) * 0.001
      if (cost >= least) continue
      least = cost
      best = [across, down]
    }
  }
  return best
}

test.describe('the boat', () => {
  // Reduced motion shows the engine's first picture and stays on it.
  test.use({ reducedMotion: 'reduce', colorScheme: 'light' })

  for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1199, 700], [1200, 600], [1280, 800], [1920, 1080]] as const) {
    test(`does not move when the engine takes over at ${width} px`, async ({ page, context }) => {
      await context.addInitScript(() => localStorage.setItem('cookie-notice', 'seen'))
      await page.setViewportSize({ width, height })
      const real = await context.newPage()
      await real.setViewportSize({ width, height })
      await holdEngine(page)
      await Promise.all([page.goto('/'), real.goto('/')])
      await expect(real.locator('.path-scene')).toHaveAttribute('data-drawn', 'true', { timeout: 20_000 })
      await expect(real.locator('.scene-still')).toHaveCount(0)
      const still = await findJib(page)
      expect(still.filter(Boolean).length).toBeGreaterThan(20)
      // WebKit hands the worker's frame to the page a little after the engine says it has drawn.
      let drawn: Jib = []
      await expect.poll(async () => {
        drawn = await findJib(real)
        return drawn.filter(Boolean).length
      }, { timeout: 20_000 }).toBeGreaterThan(20)
      const [across, down] = moveBetween(still, drawn)
      expect(Math.abs(across), 'across').toBeLessThanOrEqual(1)
      expect(Math.abs(down), 'down').toBeLessThanOrEqual(1)
    })
  }
})

test('says that the scene loads, and keeps its control out of reach until it works', async ({ page }) => {
  const { promise: held, resolve: release } = Promise.withResolvers<null>()
  await page.route(/worker[^/]*\.js/, async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/')
  const scene = page.locator('.path-scene')
  const control = page.locator('.path-scene__sail')
  await expect(scene.locator('.scene-still')).toHaveAttribute('aria-busy', 'true')
  await expect(scene.getByText('Loading the scene…')).toHaveCount(1)
  await expect(control).toHaveAttribute('inert')
  const before = await control.boundingBox()
  release(null)
  await expect(scene).toHaveAttribute('data-drawn', 'true', { timeout: 20_000 })
  await expect(scene.locator('.scene-still')).toHaveCount(0)
  await expect(scene.getByText('Loading the scene…')).toHaveCount(0)
  await expect(control).not.toHaveAttribute('inert')
  const after = await control.boundingBox()
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(5)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the still scene stays, without a control that would never work', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.scene-still__boat')).toBeVisible()
    await expect(page.locator('.path-scene__sail')).toBeHidden()
    await expect(page.locator('.step-card').first()).toBeAttached()
  })
})
