// Turns every SVG of the brand kit into a PNG. Usage: node render.cjs <output folder> [folder of the kit to render alone]
const { readdirSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { join, dirname } = require('node:path')
const { crc32 } = require('node:zlib')
const { chromium } = require('playwright')

const [, , folder, only] = process.argv

/** Double density for what LinkedIn shows on sharp screens; exact size where a platform expects it. */
const densityOf = file => file.includes('banniere') ? 2 : 1

/**
 * Writes the title of a drawing in its picture, as the `iTXt` chunk that PNG keeps for it, right after the header.
 * @param png The picture.
 * @param title The title.
 * @returns The picture with its title.
 */
function withTitle(png, title) {
  // Keyword, then: not compressed, no language, no translated keyword.
  const body = Buffer.concat([Buffer.from('iTXtTitle\0\0\0\0\0'), Buffer.from(title)])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(body.length - 4)
  const check = Buffer.alloc(4)
  check.writeUInt32BE(crc32(body))
  // The signature is 8 bytes long and the header chunk 25.
  return Buffer.concat([png.subarray(0, 33), length, body, check, png.subarray(33)])
}

/**
 * Prints the business card as a two-page vector PDF of 91 x 61 mm: 85 x 55 mm once cut, 3 mm of bleed around.
 * Each side is an image of its own, because the two drawings use the same gradient names.
 */
async function printCard(browser) {
  const sides = ['carte-recto', 'carte-verso'].map((name) => {
    const drawing = readFileSync(join(folder, 'svg', 'carte', `${name}.svg`)).toString('base64')
    return `<img src="data:image/svg+xml;base64,${drawing}">`
  })
  const page = await browser.newPage()
  await page.setContent(`<title>Arthur Hamelin</title><style>@page{size:91mm 61mm;margin:0}body{margin:0}img{display:block;width:91mm;height:61mm;break-after:page}img:last-child{break-after:auto}</style>${sides.join('')}`)
  mkdirSync(join(folder, 'pdf'), { recursive: true })
  await page.pdf({ path: join(folder, 'pdf', 'carte-de-visite.pdf'), preferCSSPageSize: true, printBackground: true })
  await page.close()
}

/** Opens each SVG of the folder in the browser and saves its picture under png/, transparent grounds kept. */
async function main() {
  const browser = await chromium.launch()
  for (const file of readdirSync(join(folder, 'svg'), { recursive: true }).filter(name => name.endsWith('.svg') && (!only || name.startsWith(`${only}/`)))) {
    const svg = readFileSync(join(folder, 'svg', file), 'utf8')
    const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: densityOf(file) })
    await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`)
    const path = join(folder, 'png', file.replace('.svg', '.png'))
    mkdirSync(dirname(path), { recursive: true })
    const png = await page.screenshot({ omitBackground: true })
    // Written without the escapes of XML: only `&`, `<` and `>` have one in the titles of build.py.
    const title = svg.match(/<title>([^<]*)<\/title>/)?.[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#x27;', '\'').replaceAll('&amp;', '&')
    writeFileSync(path, title ? withTitle(png, title) : png)
    await page.close()
  }
  if (!only) await printCard(browser)
  await browser.close()
}

main()
