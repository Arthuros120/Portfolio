import type { Pair } from '../manifest'
import type { Property } from '../measure'

/** The words are not those of the board (its examples were placeholders): only their look and their place count. */
export const OTHER_WORDS: Property[] = ['width', 'height']

/** On the board the sea is an element of its own, on the site the ground of the scene: the pixels tell, not the style. */
export const OVER_SEA: Property[] = ['ground']

/** A line of a drawing: only its colour counts, its shape is compared by eye. */
export const LINE_ONLY: Property[] = ['x', 'y', 'width', 'height', 'font', 'size', 'weight', 'line', 'radius', 'border', 'colour', 'ground']

/** A centred line of text: the block around it may be wider on one side, the text stands at the same place. */
export const CENTRED: Property[] = ['x', 'width']

/**
 * Writes one pair whose element has no role of its own on the site.
 * @param name Its name in the messages.
 * @param board The CSS selector on the board.
 * @param site The CSS selector on the site.
 * @param options What it is measured from, the properties left out, and what draws its line.
 * @returns The pair.
 */
export function pair(name: string, board: string, site: string, options: Pick<Pair, 'within' | 'ignored' | 'line'> = {}): Pair {
  return { name, board, site: page => page.locator(site), ...options }
}
