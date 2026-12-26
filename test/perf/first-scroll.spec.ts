import { expect, test, type Browser } from '@playwright/test'

test.setTimeout(120_000)

/**
 * Scrolls a page loaded anew from top to bottom, on a phone whose processor is slowed four times.
 * @param browser The browser of the test.
 * @returns The longest task of the scroll in milliseconds, and how many frames it took to reach the end.
 */
async function longestTask(browser: Browser): Promise<{ longest: number, frames: number }> {
  const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const session = await context.newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.goto('/')
  await expect(page.locator('.path-scene')).toHaveAttribute('data-drawn', 'true', { timeout: 30_000 })
  // What the page still loads when idle is not part of the scroll.
  await page.waitForTimeout(3000)
  const scroll = await page.evaluate(async () => {
    const durations: number[] = []
    const observer = new PerformanceObserver(list => durations.push(...list.getEntries().map(entry => entry.duration)))
    observer.observe({ type: 'longtask' })
    // The page grows while its far sections are laid out: the end is where scrolling no longer moves.
    let frames = 0
    for (let last = -1; scrollY !== last; frames++) {
      last = scrollY
      scrollBy({ top: 120, behavior: 'instant' })
      await new Promise(requestAnimationFrame)
    }
    await new Promise(resolve => setTimeout(resolve, 1000))
    observer.disconnect()
    return { longest: Math.max(0, ...durations), frames }
  })
  await context.close()
  return scroll
}

test('the first scroll holds no long task', async ({ browser }) => {
  const runs = []
  for (let run = 0; run < 3; run++) runs.push(await longestTask(browser))
  console.info(`first scroll: ${JSON.stringify(runs)}`)
  // A task under 50 ms is not a long one and counts as 0: the scroll must have reached the end for that to mean something.
  for (const run of runs) expect(run.frames).toBeGreaterThan(100)
  // The best of the three runs: what else runs on the machine only adds time. The budget is in Spec 18.
  expect(Math.min(...runs.map(run => run.longest))).toBeLessThanOrEqual(100)
})
