// Turns every SVG of the brand kit into a PNG. Usage: node render.cjs <output folder>
const { readdirSync, mkdirSync, readFileSync } = require('node:fs')
const { join, dirname } = require('node:path')
const { chromium } = require('playwright')

const folder = process.argv[2]

/** Double density for what LinkedIn shows on sharp screens; exact size where a platform expects it. */
const densityOf = file => file.includes('banniere') ? 2 : 1

/** Opens each SVG of the folder in the browser and saves its picture under png/, transparent grounds kept. */
async function main() {
  const browser = await chromium.launch()
  for (const file of readdirSync(join(folder, 'svg'), { recursive: true }).filter(name => name.endsWith('.svg'))) {
    const svg = readFileSync(join(folder, 'svg', file), 'utf8')
    const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: densityOf(file) })
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`)
    const path = join(folder, 'png', file.replace('.svg', '.png'))
    mkdirSync(dirname(path), { recursive: true })
    await page.screenshot({ path, omitBackground: true })
    await page.close()
  }
  await browser.close()
}

main()
