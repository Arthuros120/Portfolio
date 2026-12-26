// Turns every SVG of the brand kit into a PNG, and draws the small pictures of the screen "Ressources" (Spec 30).
// Usage: node render.cjs <output folder> [folder of the kit to render alone]
const { readdirSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const { basename, join, dirname } = require('node:path')
const { crc32 } = require('node:zlib')
const { chromium } = require('playwright')

const [, , folder, only] = process.argv

/** The longest side of a small picture, in pixels (Spec 30). */
const PREVIEW = 480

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
 * Writes the small picture of a visual, as WebP: the screen never loads the whole file to show it.
 * @param page A blank page of the browser.
 * @param source The visual, as a data address.
 * @param name The name of the picture.
 */
async function writePreview(page, source, name) {
  const picture = await page.evaluate(async ([address, most]) => {
    const image = new Image()
    image.src = address
    await image.decode()
    const scale = Math.min(1, most / image.naturalWidth, most / image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.86).split(',')[1]
  }, [source, PREVIEW])
  mkdirSync(join(folder, 'apercus'), { recursive: true })
  writeFileSync(join(folder, 'apercus', `${name}.webp`), Buffer.from(picture, 'base64'))
}

/**
 * Draws the small picture of every PNG of the kit and of the site's illustrations, and of what has no PNG: the
 * signature and the usage sheet, from their pages.
 * @param browser The browser.
 */
async function drawPreviews(browser) {
  const page = await browser.newPage()
  /** A PNG as an address the page can read. */
  const address = png => `data:image/png;base64,${png.toString('base64')}`
  const illustrations = join(__dirname, '../illustrations/png')
  for (const [root, nameOf] of [[join(folder, 'png'), file => basename(file, '.png')], [illustrations, file => `${basename(file, '.png')}-${dirname(file)}`]]) {
    for (const file of readdirSync(root, { recursive: true }).filter(name => name.endsWith('.png'))) await writePreview(page, address(readFileSync(join(root, file))), nameOf(file))
  }
  const sheet = await browser.newPage({ viewport: { width: 794, height: 1123 } })
  await sheet.setContent(usageSheet())
  await sheet.evaluate(() => document.fonts.ready)
  await writePreview(page, address(await sheet.screenshot()), 'mode-d-emploi')
  for (const language of ['fr', 'en']) {
    // On white, as in a mail: its texts are dark, and the area may be too.
    await sheet.setContent(`<style>table{padding:12px}</style>${readFileSync(join(folder, 'texte', `signature-${language}.html`), 'utf8')}`)
    await writePreview(page, address(await sheet.locator('table').screenshot()), `signature-${language}`)
  }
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

/**
 * Prepares the page of the usage sheet, with its fonts and the drawings it shows inside.
 * @returns The page.
 */
function usageSheet() {
  /** One font of the site, taken from its package. */
  const font = (family, name, weight) => `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(__dirname, `../../node_modules/@fontsource/${name}/files/${name}-latin-${weight}-normal.woff2`)).toString('base64')})}`
  const fonts = [font('Chewy', 'chewy', 400), ...[400, 700].map(weight => font('Atkinson Hyperlegible', 'atkinson-hyperlegible', weight))]
  return readFileSync(join(__dirname, 'mode-d-emploi.html'), 'utf8')
    .replace('<style>', `<style>${fonts.join('')}`)
    .replace(/src="(svg\/[^"]+)"/g, (_match, path) => `src="data:image/svg+xml;base64,${readFileSync(join(folder, path)).toString('base64')}"`)
}

/**
 * Prints the usage sheet, an A4 page that shows the drawings of the kit.
 * @param browser The browser.
 */
async function printSheet(browser) {
  const page = await browser.newPage()
  await page.setContent(usageSheet())
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: join(folder, 'pdf', 'mode-d-emploi.pdf'), preferCSSPageSize: true, printBackground: true })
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
  if (!only) {
    await printCard(browser)
    await printSheet(browser)
    await drawPreviews(browser)
  }
  await browser.close()
}

main()
