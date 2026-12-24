// Turns every SVG of the brand kit into a PNG. Usage: node render.cjs <output folder>
const { readdirSync, mkdirSync, readFileSync } = require('node:fs')
const { join, dirname } = require('node:path')
const { chromium } = require('playwright')

const folder = process.argv[2]

/** Double density for what LinkedIn shows on sharp screens; exact size where a platform expects it. */
const densityOf = file => file.includes('banniere') ? 2 : 1

/**
 * Prints the business card as a two-page vector PDF of 91 x 61 mm: 85 x 55 mm once cut, 3 mm of bleed around.
 * Each side is an image of its own, because the two drawings use the same gradient names.
 */
async function printCard(browser, language) {
  const sides = [`carte-${language}-recto`, 'carte-verso'].map((name) => {
    const drawing = readFileSync(join(folder, 'svg', 'carte', `${name}.svg`)).toString('base64')
    return `<img src="data:image/svg+xml;base64,${drawing}">`
  })
  const page = await browser.newPage()
  await page.setContent(`<title>Arthur Hamelin</title><style>@page{size:91mm 61mm;margin:0}body{margin:0}img{display:block;width:91mm;height:61mm;break-after:page}img:last-child{break-after:auto}</style>${sides.join('')}`)
  mkdirSync(join(folder, 'pdf'), { recursive: true })
  await page.pdf({ path: join(folder, 'pdf', `carte-${language}.pdf`), preferCSSPageSize: true, printBackground: true })
  await page.close()
}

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
  for (const language of ['fr', 'en']) await printCard(browser, language)
  await browser.close()
}

main()
