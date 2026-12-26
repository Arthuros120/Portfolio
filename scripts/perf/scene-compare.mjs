// Compares the scene of this checkout with the one of another, picture by picture and in cost (issue 227).
// Usage: node scripts/perf/scene-compare.mjs <other checkout> [chromium|webkit]. A picture passes when at most one pixel
// in a thousand differs.
import * as playwright from '@playwright/test'
import { serveScene } from './scene-server.mjs'

const [other, browserName = 'chromium'] = process.argv.slice(2)
const SIZES = [{ width: 1440, height: 800, ratio: 2 }, { width: 390, height: 760, ratio: 2 }]
const MOMENTS = [{ moment: 'port' }, { moment: 'step', stop: 1 }, { moment: 'step', stop: 5 }, { moment: 'step', stop: 9 }, { moment: 'crossing', stop: 3 }]

const browser = await playwright[browserName].launch()
/**
 * Opens the bench of a checkout.
 * @param {string} root The checkout.
 * @returns {Promise<{ page: import('@playwright/test').Page, close: () => void }>} Its page, and what stops its server.
 */
async function openBench(root) {
  const { address, close } = await serveScene(root)
  const page = await browser.newPage()
  await page.goto(address)
  await page.waitForFunction(() => globalThis.ready, null, { polling: 100 })
  return { page, close }
}
const [before, after] = await Promise.all([other, process.cwd()].map(openBench))

/**
 * Counts the pixels that differ between two pictures, in the page.
 * @param {string[]} pictures Two data addresses.
 * @returns {Promise<{ share: number, largest: number }>} Their share, and the largest difference of a channel.
 */
async function differ(pictures) {
  const [left, right] = await Promise.all(pictures.map(async (address) => {
    const image = new Image()
    image.src = address
    await image.decode()
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')
    context.drawImage(image, 0, 0)
    return context.getImageData(0, 0, image.width, image.height).data
  }))
  let pixels = 0
  let largest = 0
  for (let index = 0; index < left.length; index += 4) {
    const gap = Math.max(...[0, 1, 2, 3].map(channel => Math.abs(left[index + channel] - right[index + channel])))
    if (gap) pixels++
    largest = Math.max(largest, gap)
  }
  return { share: pixels / (left.length / 4), largest }
}

let passed = true
for (const size of SIZES) {
  for (const moment of MOMENTS) {
    for (const night of [false, true]) {
      const setup = { ...size, ...moment, night }
      const pictures = await Promise.all([before, after].map(bench => bench.page.evaluate(value => globalThis.picture(value), setup)))
      const { share, largest } = await after.page.evaluate(differ, pictures)
      if (share > 0.001) passed = false
      console.log(`${share > 0.001 ? 'DIFFERS' : 'same   '} ${size.width} px, ${moment.moment} ${moment.stop ?? ''} ${night ? 'night' : 'day'}: ${(share * 100).toFixed(3)} % of the pixels, by ${largest} at most`)
    }
  }
}
for (const moment of ['port', 'step', 'crossing']) {
  const costs = []
  for (const bench of [before, after]) costs.push(await bench.page.evaluate(value => globalThis.measure(value, 20), { moment, ...SIZES[0] }))
  console.log(`${moment}: ${costs[0].frame} ms per frame, then ${costs[1].frame} ms`)
}
await browser.close()
before.close()
after.close()
process.exitCode = passed ? 0 : 1
