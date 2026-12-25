import type { Page } from '@playwright/test'
import type { Entry } from '../manifest'
import { LINE_ONLY, pair } from './pair'

// The docked boat as the page's scrollbar (Spec 25). The boards end their page after two sections and carry the header
// of the V1, so the page under the line is not compared here: Main and Mobile do it.
// AscenseurEtats is a sheet of explanations with enlarged drawings: compared by eye.

const line = pair('docked line', '.dln .wg', '.hp-in', { ignored: LINE_ONLY, line: '::before' })
const name = pair('section name', '.dln .lb', '.boat-scrollbar__label', { ignored: ['x', 'y'] })

/**
 * Scrolls to the steps, where the boards are, and takes the boat in the hand: a mouse merely over it is lost when the
 * comparison stills the page.
 * @param page The page.
 */
const holdBoat = async (page: Page) => {
  await page.evaluate(() => scrollTo({ top: document.querySelector('.step-list__title')!.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }))
  const boat = (await page.locator('.boat-scrollbar__boat').boundingBox())!
  await page.mouse.move(boat.x + 14, boat.y + 12)
  await page.mouse.down()
  await page.mouse.move(boat.x + 20, boat.y + 12, { steps: 3 })
  await page.locator('.boat-scrollbar__label').waitFor()
}

export const scrollbar: Entry[] = [
  { board: 'Ascenseur', url: '/', theme: 'light', pairs: [line, name], act: holdBoat, maxDifference: 0.06 },
  { board: 'AscenseurMobile', url: '/', theme: 'light', pairs: [line, name], act: holdBoat, maxDifference: 0.07 },
]
