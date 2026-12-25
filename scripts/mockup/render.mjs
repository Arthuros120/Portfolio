/**
 * Draws the boards of the mockup as images, in .mockup/reference/ (issue 219).
 * Usage: pnpm mockup:render [board…] (every board by default).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { cpus } from 'node:os'
import { chromium } from '@playwright/test'
import { findBoard, listBoards, openBoard } from './boards.ts'

const OUTPUT = new URL('../../.mockup/reference/', import.meta.url).pathname

const names = process.argv.slice(2)
const boards = names.length > 0 ? names.map(findBoard) : listBoards()
const waiting = [...boards]
const failures = []

mkdirSync(OUTPUT, { recursive: true })
const browser = await chromium.launch()

/**
 * Takes the image of a page once it no longer changes: a blurred ground can settle a frame after the rest.
 * @param {import('@playwright/test').Page} page - The page.
 * @returns {Promise<Buffer>} The image.
 */
async function steadyImage(page) {
  let image = await page.screenshot()
  for (let attempt = 0; attempt < 5; attempt++) {
    const next = await page.screenshot()
    if (next.equals(image)) break
    image = next
  }
  return image
}

/** Draws boards until none is left. */
async function draw() {
  for (let board = waiting.shift(); board; board = waiting.shift()) {
    const page = await browser.newPage({ deviceScaleFactor: 2 })
    try {
      await openBoard(page, board)
      writeFileSync(`${OUTPUT}${board.name}.png`, await steadyImage(page))
    }
    catch (error) {
      failures.push(error instanceof Error ? error.message : String(error))
    }
    await page.close()
  }
}

await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, draw))
await browser.close()

console.log(`${boards.length - failures.length} of ${boards.length} boards drawn in .mockup/reference/`)
if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exitCode = 1
}
