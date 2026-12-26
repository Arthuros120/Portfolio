import { expect, test, type Page } from '@playwright/test'
import { gotoHydrated } from '../e2e/hydrated'
import { countSceneFrames, countWork } from './trace'

// The work of the page, counted (issue 224): what Lighthouse does not see, scrolling and sailing.
test.use({ locale: 'fr-FR', viewport: { width: 1440, height: 900 } })
test.setTimeout(90_000)

/**
 * Opens the home page and waits until the scene has drawn and the page is idle.
 * @param page The Playwright page.
 */
async function openHome(page: Page) {
  await gotoHydrated(page, '/')
  await expect(page.locator('.path-scene')).toHaveAttribute('data-drawn', 'true', { timeout: 20_000 })
  await page.waitForTimeout(1500)
}

/**
 * Scrolls from a share of the page to another, one step per frame.
 * @param page The Playwright page.
 * @param from The start, from 0 to 1.
 * @param to The end, from 0 to 1.
 * @param frames The number of frames.
 */
async function scrollPage(page: Page, from: number, to: number, frames: number) {
  await page.evaluate(async ({ from, to, frames }) => {
    const height = document.documentElement.scrollHeight - innerHeight
    for (let index = 0; index <= frames; index++) {
      scrollTo({ top: height * (from + (to - from) * index / frames), behavior: 'instant' })
      await new Promise(requestAnimationFrame)
    }
  }, { from, to, frames })
}

/**
 * Writes a figure in the report, so a pull request can compare it.
 * @param name What was measured.
 * @param figures The figures.
 */
function note(name: string, figures: object) {
  const description = JSON.stringify(figures)
  test.info().annotations.push({ type: name, description })
  console.log(`${name}: ${description}`)
}

test('a scroll frame restyles few elements', async ({ page, browser }) => {
  await openHome(page)
  // Once down and back first: the sections and their code load on the way, which is not what this counts.
  await scrollPage(page, 0, 1, 60)
  await page.waitForTimeout(1500)
  const frames = 60
  const work = await countWork(browser, () => scrollPage(page, 1 / 3, 1, frames))
  const restyledPerFrame = Math.round(work.restyled / frames)
  note('scroll', { ...work, restyledPerFrame })
  expect(restyledPerFrame).toBeLessThanOrEqual(80)
})

test('a crossing leaves the page almost idle', async ({ page, browser }) => {
  // Each status the worker sends makes PathScene render once.
  await page.addInitScript(() => {
    const counter = window as unknown as { sceneStatuses: number }
    counter.sceneStatuses = 0
    const listen = Worker.prototype.addEventListener as (this: Worker, type: string, listener: (event: MessageEvent) => void) => void
    Worker.prototype.addEventListener = function (this: Worker, type: string, listener: (event: MessageEvent) => void) {
      listen.call(this, type, (event) => {
        if (event.data.kind === 'status') counter.sceneStatuses++
        listener(event)
      })
    } as typeof Worker.prototype.addEventListener
  })
  await openHome(page)
  /**
   * The statuses received so far.
   * @returns Their number.
   */
  const statuses = () => page.evaluate(() => (window as unknown as { sceneStatuses: number }).sceneStatuses)
  const statusesBefore = await statuses()
  let frames = 0
  const work = await countWork(browser, async () => {
    frames = await page.evaluate(async () => {
      const scene = document.querySelector<HTMLElement>('.path-scene')!
      document.querySelector<HTMLElement>('.path-scene__sail-button')!.click()
      let count = 0
      while (scene.dataset.busy === 'true' || scene.dataset.position === '0') {
        await new Promise(requestAnimationFrame)
        count++
      }
      return count
    })
  })
  const restyledPerFrame = Math.round(work.restyled / frames)
  const renders = await statuses() - statusesBefore
  note('crossing', { ...work, frames, restyledPerFrame, renders })
  expect(renders).toBeGreaterThan(0)
  expect(renders).toBeLessThanOrEqual(4)
  expect(restyledPerFrame).toBeLessThanOrEqual(40)
})

test('the scene at rest draws 30 frames per second at most', async ({ page }) => {
  await openHome(page)
  // At the port the demonstration's gust comes and goes, at full pace: at a step, only the sea moves.
  await page.locator('.path-scene__sail-button').click()
  await expect(page.locator('.path-scene[data-position="1"][data-busy="false"]')).toBeVisible({ timeout: 20_000 })
  await page.waitForTimeout(5000)
  const framesDrawn = await countSceneFrames(page)
  const start = Date.now()
  await page.waitForTimeout(3000)
  const perSecond = Math.round(await framesDrawn() / ((Date.now() - start) / 1000))
  note('scene at rest', { perSecond })
  expect(perSecond).toBeGreaterThan(0)
  // One more than 30: the count and the clock do not start together.
  expect(perSecond).toBeLessThanOrEqual(31)
})

test('the bottom of the page at rest', async ({ page, browser }) => {
  await openHome(page)
  await scrollPage(page, 0, 1, 60)
  await page.waitForTimeout(2000)
  const work = await countWork(browser, () => page.waitForTimeout(3000))
  note('bottom at rest', work)
  expect(work.paints).toBe(0)
})
