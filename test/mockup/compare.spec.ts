import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { expect, test } from '@playwright/test'
import { describe, explain, findDifferences, goneFrom, isKnown, openSides } from './compare'
import { manifest } from './manifest'
import { sideBySide } from './measure'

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
    // Both pages are still already: Playwright's own way would also end the animations paused halfway on purpose.
    const image = await sides.board.screenshot({ animations: 'allow' })
    const snapshot = `${entry.board}.png`
    const reference = testInfo.snapshotPath(snapshot)
    mkdirSync(dirname(reference), { recursive: true })
    writeFileSync(reference, image)
    writeFileSync(`${REPORT}/${snapshot}`, await sideBySide(page, image, await sides.site.screenshot({ animations: 'allow' })))

    const fresh = differences.filter(difference => !explain(entry.board, difference) && !isKnown(entry.known ?? [], difference)).map(describe)
    // Read by audit.spec.ts, once every board is compared.
    writeFileSync(`${REPORT}/${entry.board}.json`, JSON.stringify(differences, null, 2))
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- **${entry.board}**: ${fresh.length} new difference(s), ${differences.length - fresh.length} known\n${fresh.map(line => `  - ${line}\n`).join('')}`)
    }
    expect.soft(fresh, 'Differences with the board').toEqual([])
    expect.soft(goneFrom(entry.known ?? [], differences), 'Known differences that are gone').toEqual([])
    await expect(sides.site).toHaveScreenshot(snapshot, { maxDiffPixelRatio: entry.maxDifference, scale: 'device', animations: 'allow' })
  })
}
