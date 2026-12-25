import type { Browser, Page } from '@playwright/test'
import { openBoard, findBoard, stopMotion } from '../../scripts/mockup/boards'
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
  // Seen already, so that it covers nothing: its own boards take it back.
  await sitePage.addInitScript(() => localStorage.setItem('cookie-notice', 'seen'))
  await entry.prepare?.(sitePage)
  await sitePage.goto(entry.url)
  await sitePage.waitForFunction(() => Boolean((document.querySelector('#__nuxt') as { __vue_app__?: unknown } | null)?.__vue_app__))
  await sitePage.waitForLoadState('networkidle')
  await entry.act?.(sitePage)
  await sitePage.evaluate(() => document.fonts.ready)
  await stopMotion(sitePage)
  return { board: boardPage, site: sitePage }
}

/**
 * Measures every pair of an entry on both sides.
 * @param sides The two pages.
 * @param entry The entry.
 * @returns The properties that differ, the known ones included.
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
      await measure(actual, origin?.site(sides.site)),
      pair.ignored,
    )
    found.push(...differences.map(difference => ({ pair: pair.name, ...difference })))
  }
  return found
}

/**
 * Sorts the differences found from those the audit already holds.
 * @param differences What the comparison found.
 * @param known What the entry declares.
 * @returns The new differences, and the declared ones that are gone, as sentences.
 */
export function judge(differences: Difference[], known: KnownDifference[] = []) {
  /**
   * Finds whether a property of a pair is declared.
   * @param difference The difference found.
   * @returns True when the entry holds it.
   */
  const declared = (difference: Difference) =>
    known.some(({ pair, properties }) => pair === difference.pair && properties.includes(difference.property))
  return {
    fresh: differences.filter(difference => !declared(difference))
      .map(({ pair, property, expected, found }) => `${pair}: ${property} is ${found} on the site, ${expected} on the board`),
    gone: known.flatMap(({ pair, properties }) => properties
      .filter(property => !differences.some(difference => difference.pair === pair && difference.property === property))
      .map(property => `${pair}: ${property} matches the board now, remove it from "known"`)),
  }
}
