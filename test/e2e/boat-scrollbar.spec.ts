import { expect, test, type Page } from '@playwright/test'
import { gotoHydrated } from './hydrated'

// Spec 25 / issue 255: the docked boat pulls the page, and the browser's own ways to scroll stay as they are.
test.use({ locale: 'fr-FR' })

/**
 * Opens the page of the anchors with the line docked, and waits for what makes it a scrollbar.
 * @param page The Playwright page.
 * @param width The width of the window.
 */
async function openDocked(page: Page, width = 1280) {
  await page.setViewportSize({ width, height: 700 })
  await gotoHydrated(page, '/e2e/anchors')
  await page.evaluate(() => scrollTo(0, 2000))
  await expect(page.locator('.boat-scrollbar')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.querySelector<HTMLElement>('.hp')!.style.getPropertyValue('--hp-o'))).toBe('1.000')
  // The header makes room for the line in the first frames, which moves the line down: its height is read once settled.
  await page.locator('.boat-scrollbar').evaluate(async (line) => {
    for (let still = 0, last = NaN; still < 10;) {
      const { y } = line.getBoundingClientRect()
      still = y === last ? still + 1 : 0
      last = y
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
  })
  // Drawn, but not yet under the pointer in the very first frames.
  await expect.poll(() => page.evaluate(() => document.elementFromPoint(innerWidth / 2, document.querySelector('.boat-scrollbar__boat')!.getBoundingClientRect().y + 12)?.className)).toContain('boat-scrollbar')
}

/**
 * Reads where the boat, its line and the page are.
 * @param page The Playwright page.
 * @returns The middle of the boat, the ends of the line, the height to press, the scroll position and its end.
 */
const read = (page: Page) => page.evaluate(() => {
  const boat = document.querySelector('.boat-scrollbar__boat')!.getBoundingClientRect()
  const line = document.querySelector('.boat-scrollbar')!.getBoundingClientRect()
  return { boat: boat.x + boat.width / 2, left: line.left, right: line.right, middle: boat.y + 12, scroll: scrollY, end: document.documentElement.scrollHeight - innerHeight }
})

for (const width of [320, 768, 1920]) {
  test(`pulled from one end of its line to the other, the boat scrolls the whole page (${width}px)`, async ({ page }) => {
    await openDocked(page, width)
    const start = await read(page)
    await page.mouse.move(start.boat + 3, start.middle)
    await page.mouse.down()
    // Grabbing never moves the page.
    expect((await read(page)).scroll).toBe(start.scroll)
    await page.mouse.move(start.right + 40, start.middle + 200, { steps: 8 })
    await expect.poll(async () => (await read(page)).scroll).toBeGreaterThan(start.end - 2)
    await page.mouse.move(start.left - 40, start.middle, { steps: 8 })
    await expect.poll(async () => (await read(page)).scroll).toBeLessThan(900)
    // The line stays under the hand, docked.
    await expect(page.locator('html')).toHaveClass(/hp-on/)
    await page.mouse.move((start.left + start.right) / 2, start.middle, { steps: 4 })
    await page.mouse.up()
    // The boat is drawn one frame after the page has moved.
    await expect.poll(async () => Math.abs((await read(page)).boat - (start.left + start.right) / 2)).toBeLessThan(5)
    const released = await read(page)
    await page.waitForTimeout(200)
    expect((await read(page)).scroll).toBe(released.scroll)
  })
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`a click on the line brings the page to that place (motion: ${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    await openDocked(page)
    const { left, right, middle } = await read(page)
    const positions = await page.evaluateHandle(() => {
      const seen = new Set<number>()
      addEventListener('scroll', () => seen.add(scrollY))
      return seen
    })
    for (const share of [0.75, 0.3]) {
      const place = left + (right - left) * share
      await page.mouse.click(place, middle)
      await expect.poll(async () => Math.abs((await read(page)).boat - place)).toBeLessThan((right - left) / 100)
    }
    // Without motion the page goes there in one move, never through the positions between.
    const moves = await positions.evaluate(seen => seen.size)
    if (motion === 'reduce') expect(moves).toBe(2)
    else expect(moves).toBeGreaterThan(4)
  })
}

test('a click on the boat itself moves nothing', async ({ page }) => {
  await openDocked(page)
  const { boat, middle, scroll } = await read(page)
  await page.mouse.click(boat + 6, middle)
  await page.waitForTimeout(200)
  expect((await read(page)).scroll).toBe(scroll)
})

test('the marks and the name of the section show under the pointer only', async ({ page }) => {
  await openDocked(page)
  const buoys = page.locator('.boat-scrollbar__buoy')
  const label = page.locator('.boat-scrollbar__label')
  await expect(buoys).toHaveCount(0)
  const { boat, middle, right } = await read(page)
  await page.mouse.move(boat, middle)
  await expect(buoys).toHaveCount(7)
  await expect(label).toHaveText('Projets')
  await page.mouse.down()
  await page.mouse.move(right, middle, { steps: 5 })
  await expect(label).toHaveText('Contact')
  const box = (await label.boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(1280)
  await page.mouse.up()
  await page.mouse.move(300, 500)
  await expect(buoys).toHaveCount(0)
  await expect(label).toHaveCount(0)
})

test('nothing is new for the keyboard, for assistive technology or for the header’s controls', async ({ page }) => {
  await openDocked(page)
  const before = await read(page)
  await page.keyboard.press('PageDown')
  await expect.poll(async () => (await read(page)).boat).toBeGreaterThan(before.boat)
  const covered = await page.evaluate(() => {
    const line = document.querySelector('.boat-scrollbar')!
    const top = line.getBoundingClientRect().top
    return {
      focusable: line.querySelectorAll('a, button, input, [tabindex]').length,
      hidden: line.closest('[aria-hidden="true"]') !== null,
      controls: [...document.querySelectorAll('.site-header a, .site-header button')].filter(control => control.getBoundingClientRect().bottom > top + 0.5).length,
    }
  })
  expect(covered).toEqual({ focusable: 0, hidden: true, controls: 0 })
})

test('pulling writes the scroll once per frame at most and reads no layout', async ({ page }) => {
  await openDocked(page)
  const cost = await page.evaluate(async () => {
    const line = document.querySelector('.boat-scrollbar')!
    const start = document.querySelector('.boat-scrollbar__boat')!.getBoundingClientRect()
    line.setPointerCapture = () => {}
    /**
     * Sends one pointer event to the line.
     * @param type The event.
     * @param clientX The place.
     * @returns Nothing of use.
     */
    const send = (type: string, clientX: number) => line.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, clientX }))
    send('pointerdown', start.x)
    send('pointermove', start.x + 10)
    for (let quiet = 0; quiet < 10; quiet++) await new Promise(requestAnimationFrame)
    let reads = 0
    let writes = 0
    const [readBox, write] = [Element.prototype.getBoundingClientRect, window.scrollTo]
    Element.prototype.getBoundingClientRect = function () {
      reads++
      return readBox.call(this)
    }
    window.scrollTo = ((options: ScrollToOptions) => {
      writes++
      write.call(window, options)
    }) as typeof window.scrollTo
    for (let step = 1; step <= 60; step++) {
      send('pointermove', start.x + 10 + step)
      if (step % 3 === 0) await new Promise(requestAnimationFrame)
    }
    Element.prototype.getBoundingClientRect = readBox
    window.scrollTo = write
    send('pointerup', start.x + 70)
    return { reads, writes }
  })
  expect(cost.reads).toBe(0)
  expect(cost.writes).toBeGreaterThan(10)
  expect(cost.writes).toBeLessThanOrEqual(21)
})

test.describe('with a finger', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 700 } })

  test('the boat has 44 pixels to be grabbed, away from the edges, and pulls the page', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'real touches need the Chrome DevTools protocol')
    await openDocked(page, 360)
    const boat = (await page.locator('.boat-scrollbar__boat').boundingBox())!
    expect([boat.width, boat.height]).toEqual([44, 44])
    const { boat: from, left, right, middle, scroll } = await read(page)
    expect(left).toBeGreaterThanOrEqual(24)
    expect(right).toBeLessThanOrEqual(336)
    const session = await page.context().newCDPSession(page)
    /**
     * Sends one touch event.
     * @param type The event.
     * @param points Where the finger is.
     * @returns The answer of the browser.
     */
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...points: { x: number, y: number }[]) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
    await touch('touchStart', { x: from, y: middle })
    for (let step = 1; step <= 10; step++) await touch('touchMove', { x: from + step * 12, y: middle })
    await expect.poll(async () => (await read(page)).scroll).toBeGreaterThan(scroll + 1000)
    await expect(page.locator('.boat-scrollbar__label')).toBeVisible()
    await touch('touchEnd')
    await expect(page.locator('.boat-scrollbar__label')).toHaveCount(0)
    // Up and down, the page scrolls as usual.
    const pulled = await read(page)
    await touch('touchStart', { x: pulled.boat, y: 40 })
    for (let step = 1; step <= 10; step++) await touch('touchMove', { x: pulled.boat, y: 40 + step * 30 })
    await touch('touchEnd')
    await expect.poll(async () => (await read(page)).scroll).toBeLessThan(pulled.scroll - 100)
  })
})
