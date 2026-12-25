import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { expect, test } from '@playwright/test'
import { findDifferences, judge, openSides } from './compare'
import { manifest } from './manifest'
import { sideBySide } from './measure'

// Mockup fidelity (Spec 18, issue 220): the measures of each pair, then the pixels of the screen, against the board
// drawn on this same machine. A difference is fixed, or accepted by Arthur: never by the author of the pull request.
const REPORT = '.mockup/report'
mkdirSync(REPORT, { recursive: true })

for (const entry of manifest) {
  test(`${entry.board} (${entry.url}, ${entry.theme})`, async ({ browser, page }, testInfo) => {
    const sides = await openSides(browser, entry)
    const differences = await findDifferences(sides, entry)

    // Hidden rather than masked: Playwright's own masks would paint over what stands in front of the part.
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

    const { fresh, gone } = judge(differences, entry.known)
    if (process.env.GITHUB_STEP_SUMMARY) {
      const known = entry.known?.length ? `, ${entry.known.flatMap(({ properties }) => properties).length} known` : ''
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- **${entry.board}**: ${fresh.length} new difference(s)${known}\n${fresh.map(line => `  - ${line}\n`).join('')}`)
    }
    expect.soft(fresh, 'Differences with the board').toEqual([])
    expect.soft(gone, 'Known differences that are gone').toEqual([])
    await expect(sides.site).toHaveScreenshot(snapshot, { maxDiffPixelRatio: entry.maxDifference, scale: 'device', animations: 'allow' })
  })
}
