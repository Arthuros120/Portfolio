import type { Browser, Locator, Page } from '@playwright/test'
import { openBoard, findBoard, stopMotion } from '../../scripts/mockup/boards'
import { audit } from './audit'
import type { AuditRow } from './audit'
import type { Entry, KnownDifference } from './manifest'
import { compareMeasures, measure } from './measure'
import type { Property } from './measure'

/** One property that differs between the board and the site. */
export interface Difference { pair: string, property: Property, expected: string, found: string }

/** The two pages of an entry, ready to be compared. */
export interface Sides { board: Page, site: Page }

/**
 * Finds the size of the real screen on a board that also shows its other states below (docs/mockup/v2/README.md).
 * @param board The open board.
 * @returns The size of its `data-mockup="screen"`; nothing when the whole board is the screen.
 */
async function screenSize(board: Page) {
  const screen = board.locator('[data-mockup="screen"]')
  if (await screen.count() === 0) return undefined
  const box = await screen.boundingBox()
  if (!box || box.x !== 0 || box.y !== 0) throw new Error('The screen of the board must start at its top left corner')
  return { width: box.width, height: box.height }
}

/**
 * Scrolls the site until an element stands at the height it has on the board.
 * @param board The element on the board.
 * @param site The element on the site.
 */
async function align(board: Locator, site: Locator) {
  const height = await board.evaluate(element => element.getBoundingClientRect().y)
  await site.evaluate(async (element, target) => {
    // Several times: what comes near the screen takes its real height only then, and pushes the element.
    for (let still = 0; still < 5; still++) {
      const gap = element.getBoundingClientRect().y - target
      if (Math.abs(gap) > 0.5) {
        const before = window.scrollY
        window.scrollBy({ top: gap, behavior: 'instant' })
        if (window.scrollY !== before) still = 0
      }
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }, height)
}

/**
 * Opens the board and the screen of an entry in the same browser, at the same size.
 * @param browser The browser.
 * @param entry The entry.
 * @returns Both pages, still.
 */
export async function openSides(browser: Browser, entry: Entry): Promise<Sides> {
  const board = findBoard(entry.board)
  const options = { deviceScaleFactor: 2, colorScheme: entry.theme, locale: 'fr-FR', timezoneId: 'Europe/Paris' } as const
  const boardPage = await browser.newPage(options)
  await openBoard(boardPage, board)
  for (const { board: part } of entry.later ?? []) await boardPage.addStyleTag({ content: `${part}{display:none!important}` })
  const viewport = await screenSize(boardPage) ?? { width: board.width, height: board.height }
  await boardPage.setViewportSize(viewport)
  const sitePage = await browser.newPage({ ...options, viewport, baseURL: 'http://localhost:4173' })
  if (entry.date) await sitePage.clock.setFixedTime(new Date(entry.date))
  // Seen already, so that it covers nothing.
  if (!entry.firstVisit) await sitePage.addInitScript(() => localStorage.setItem('cookie-notice', 'seen'))
  await entry.prepare?.(sitePage)
  await sitePage.goto(entry.url)
  // The static error pages hold no app to wait for.
  await sitePage.waitForFunction(() => {
    const root = document.querySelector('#__nuxt') as { __vue_app__?: unknown } | null
    return !root || Boolean(root.__vue_app__)
  })
  await sitePage.waitForLoadState('networkidle')
  const aligned = entry.pairs.find(({ name }) => name === entry.aligned)
  if (aligned) await align(boardPage.locator(aligned.board).first(), aligned.site(sitePage).first())
  await entry.act?.(sitePage)
  await sitePage.evaluate(() => document.fonts.ready)
  await stopMotion(sitePage)
  return { board: boardPage, site: sitePage }
}

/**
 * Measures every pair of an entry on both sides.
 * @param sides The two pages.
 * @param entry The entry.
 * @returns The properties that differ.
 */
export async function findDifferences(sides: Sides, entry: Entry): Promise<Difference[]> {
  const found: Difference[] = []
  for (const pair of entry.pairs) {
    const origin = entry.pairs.find(other => other.name === pair.within)
    const expected = sides.board.locator(pair.board)
    const actual = pair.site(sides.site)
    // A pair that matches nothing would pass for ever: it is an error of the manifest, or a missing element.
    for (const [side, target] of [['board', expected], ['site', actual]] as const) {
      if (await target.count() === 0) throw new Error(`${entry.board}, ${pair.name}: not found on the ${side}`)
    }
    const differences = compareMeasures(
      await measure(expected, origin && sides.board.locator(origin.board)),
      await measure(actual, origin?.site(sides.site), pair.line),
      pair.ignored,
    )
    found.push(...differences.map(difference => ({ pair: pair.name, ...difference })))
  }
  return found
}

/**
 * Finds the row of the audit that explains a difference.
 * @param board The board compared.
 * @param difference The difference found.
 * @returns The row; nothing when the difference is new.
 */
export function explain(board: string, difference: Difference): AuditRow | undefined {
  return audit.find(row => (!row.boards || row.boards.includes(board)) && row.covers[difference.pair]?.includes(difference.property))
}

/**
 * Finds whether an entry declares a difference itself.
 * @param known What the entry declares.
 * @param difference The difference found.
 * @returns True when it holds it.
 */
export function isKnown(known: KnownDifference[], difference: Difference): boolean {
  return known.some(({ pair, properties }) => pair === difference.pair && properties.includes(difference.property))
}

/**
 * Lists what an entry declares and the comparison no longer finds.
 * @param known What the entry declares.
 * @param differences What the comparison found.
 * @returns One sentence each.
 */
export function goneFrom(known: KnownDifference[], differences: Difference[]): string[] {
  return known.flatMap(({ pair, properties }) => properties
    .filter(property => !differences.some(difference => difference.pair === pair && difference.property === property))
    .map(property => `${pair}: ${property} matches the board now, remove it from "known"`))
}

/**
 * Writes a difference for whoever reads the result.
 * @param difference The difference.
 * @returns One sentence.
 */
export function describe(difference: Difference): string {
  const { pair, property, expected, found } = difference
  return `${pair}: ${property} is ${found} on the site, ${expected} on the board`
}
