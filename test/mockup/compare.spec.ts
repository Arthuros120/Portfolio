import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { describe, explain, findDifferences, goneFrom, isKnown, openSides } from './compare'
import { manifest } from './manifest'
import { sideBySide } from './measure'

/**
 * Puts the compared part at the top left corner of its page: at two heights that differ by a fraction of a pixel, the same
 * text is not drawn with the same pixels.
 * @param page The page.
 * @param selector The part, the first one on the page.
 */
async function moveToCorner(page: Page, selector: string) {
  await page.locator(selector).first().evaluate((part: HTMLElement) => {
    const { width } = part.getBoundingClientRect()
    for (const [property, value] of [['position', 'fixed'], ['top', '0'], ['left', '0'], ['margin', '0'], ['width', `${width}px`]] as const) part.style.setProperty(property, value, 'important')
  })
}

// Mockup fidelity (Spec 18, issue 220): the measures of each pair, then the pixels of the screen, against the board
// drawn on this same machine. A difference is fixed, or accepted by Arthur: never by the author of the pull request.
const REPORT = '.mockup/report'
mkdirSync(REPORT, { recursive: true })

/**
 * Writes the style that takes the scene away.
 * @param drawing The selector of its drawing.
 * @param ground The selector of what paints its sky and its sea.
 * @returns The style, for a page.
 */
function hide(drawing: string, ground: string) {
  return { content: `${drawing}{visibility:hidden!important}${ground}{background:none!important}` }
}

for (const entry of manifest) {
  test(`${entry.board} (${entry.url}, ${entry.theme})`, async ({ browser, page }, testInfo) => {
    const sides = await openSides(browser, entry)
    const differences = await findDifferences(sides, entry)

    if (entry.sceneHidden) {
      // Hidden rather than masked: Playwright's own masks would paint over what stands in front of the scene.
      await sides.board.addStyleTag(hide('.sea', '.scene, .band'))
      await sides.site.addStyleTag(hide('.path-scene__canvas', '.path-scene'))
    }
    for (const { board, site } of entry.masks ?? []) {
      await sides.board.addStyleTag({ content: `${board}{visibility:hidden!important}` })
      await sides.site.addStyleTag({ content: `${site}{visibility:hidden!important}` })
    }
    if (entry.part?.boardStyle) await sides.board.addStyleTag({ content: entry.part.boardStyle })
    if (entry.part) for (const [page, selector] of [[sides.board, entry.part.board], [sides.site, entry.part.site]] as const) await moveToCorner(page, selector)
    // Both pages are still already: Playwright's own way would also end the animations paused halfway on purpose.
    const [boardPart, sitePart] = entry.part ? [sides.board.locator(entry.part.board).first(), sides.site.locator(entry.part.site).first()] : [sides.board, sides.site]
    const image = await boardPart.screenshot({ animations: 'allow' })
    const snapshot = `${entry.board}.png`
    const reference = testInfo.snapshotPath(snapshot)
    mkdirSync(dirname(reference), { recursive: true })
    writeFileSync(reference, image)
    writeFileSync(`${REPORT}/${snapshot}`, await sideBySide(page, image, await sitePart.screenshot({ animations: 'allow' })))

    const fresh = differences.filter(difference => !explain(entry.board, difference) && !isKnown(entry.known ?? [], difference)).map(describe)
    // Read by audit.spec.ts, once every board is compared.
    writeFileSync(`${REPORT}/${entry.board}.json`, JSON.stringify(differences, null, 2))
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- **${entry.board}**: ${fresh.length} new difference(s), ${differences.length - fresh.length} known\n${fresh.map(line => `  - ${line}\n`).join('')}`)
    }
    expect.soft(fresh, 'Differences with the board').toEqual([])
    expect.soft(goneFrom(entry.known ?? [], differences), 'Known differences that are gone').toEqual([])
    const options = { maxDiffPixelRatio: entry.maxDifference, scale: 'device', animations: 'allow' } as const
    // Playwright types the check of a page and of an element apart.
    await (entry.part ? expect(sides.site.locator(entry.part.site).first()).toHaveScreenshot(snapshot, options) : expect(sides.site).toHaveScreenshot(snapshot, options))
  })
}
