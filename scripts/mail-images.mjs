// Writes public/mail/*.png: the sea band, the boat of the signature and the icon of a file, by day and by night, drawn
// from the V2 mockup boards (docs/mockup/v2/boards), and copies the title typeface beside them (Spec 22). An e-mail
// cannot carry SVG: these are the only images of the site's mails.
// Run `node scripts/mail-images.mjs` after changing one of these drawings on a board. The files keep their names for ever: the
// e-mails already sent point to them.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'
import { chromium } from '@playwright/test'

const folder = new URL('../public/mail/', import.meta.url)
const boards = new URL('../docs/mockup/v2/boards/', import.meta.url)

const drawings = [
  { name: 'band', board: 'MailPremierContact', nightBoard: 'MailSombre', selector: '.m > svg', width: 600, height: 124 },
  { name: 'band-phone', board: 'MailMobile', nightBoard: 'MailMobile', selector: '.m > svg', width: 370, height: 124 },
  // The edge is invisible on white. It keeps the dark hull readable where a mail app darkens the ground by itself.
  { name: 'boat', board: 'MailPremierContact', nightBoard: 'MailSombre', selector: '.sig svg', width: 42, height: 56, edge: true },
  { name: 'file', board: 'MailMerci', nightBoard: 'MailMerci', selector: '.files svg', width: 18, height: 18 },
]

/**
 * Computes the checksum that ends each part of a PNG file.
 * @param bytes The name and the data of the part.
 * @returns The CRC-32.
 */
function checksum(bytes) {
  let crc = 0xFFFFFFFF
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

/**
 * Writes one part of a PNG file.
 * @param name Its four letters.
 * @param data Its bytes.
 * @returns The part, with its length and its checksum.
 */
function part(name, data) {
  const body = Buffer.concat([Buffer.from(name), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const end = Buffer.alloc(4)
  end.writeUInt32BE(checksum(body))
  return Buffer.concat([length, body, end])
}

/**
 * Writes an image with a palette of 256 colours, three times lighter than the browser's own PNG for these flat drawings.
 * The rarest colours take the closest one that fits.
 * @param pixels Red, green, blue and opacity of each pixel.
 * @param width The width of the image.
 * @param height The height of the image.
 * @returns The PNG file.
 */
function palettePng(pixels, width, height) {
  const drawn = new Map()
  for (let index = 0; index < width * height; index++) {
    const colour = pixels.subarray(index * 4, index * 4 + 4)
    const key = colour[3] === 0 ? '0,0,0,0' : colour.join(',')
    if (!drawn.has(key)) drawn.set(key, [])
    drawn.get(key).push(index)
  }
  // The most used first: the flat colours and the gradients of the board stay exact, and only the edges of the shapes lend theirs.
  const byUse = [...drawn].sort(([, one], [, other]) => other.length - one.length)
    .map(([key, places]) => ({ colour: key.split(',').map(Number), places }))
  const palette = byUse.slice(0, 256).map(({ colour }) => colour)
  const rows = Buffer.alloc((width + 1) * height)
  for (const { colour, places } of byUse) {
    const distances = palette.map(kept => kept.reduce((total, channel, index) => total + (channel - colour[index]) ** 2, 0))
    const rank = distances.indexOf(Math.min(...distances))
    for (const index of places) rows[Math.floor(index / width) * (width + 1) + 1 + index % width] = rank
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header.set([8, 3, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    part('IHDR', header),
    part('PLTE', Buffer.from(palette.flatMap(colour => colour.slice(0, 3)))),
    part('tRNS', Buffer.from(palette.map(colour => colour[3]))),
    part('IDAT', deflateSync(rows, { level: 9 })),
    part('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(folder, { recursive: true })
const browser = await chromium.launch()
for (const { name, board, nightBoard, selector, width, height, edge } of drawings) {
  for (const night of [false, true]) {
    const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 800, height: 800 } })
    await page.route(/^https?:/, route => route.abort())
    await page.goto(new URL(`${night ? nightBoard : board}.dc.html`, boards).href)
    // The drawing alone, in the colours of its board, on nothing.
    await page.evaluate(({ selector, width, height, night, edge }) => {
      const root = document.querySelector('.r')
      root.classList.toggle('dk', night)
      const drawing = document.querySelector(selector)
      const colour = getComputedStyle(drawing).color
      root.replaceChildren(drawing)
      root.style.cssText = `padding:0;background:none;color:${colour}`
      drawing.style.cssText = `display:block;width:${width}px;height:${height}px;${edge && !night ? 'filter:drop-shadow(0 0 .6px #fff) drop-shadow(0 0 .6px #fff)' : ''}`
    }, { selector, width, height, night, edge })
    const image = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width, height } })
    const pixels = await page.evaluate(async (address) => {
      const picture = await createImageBitmap(await (await fetch(address)).blob())
      const context = new OffscreenCanvas(picture.width, picture.height).getContext('2d')
      context.drawImage(picture, 0, 0)
      return [...context.getImageData(0, 0, picture.width, picture.height).data]
    }, `data:image/png;base64,${image.toString('base64')}`)
    const file = palettePng(Buffer.from(pixels), width * 2, height * 2)
    writeFileSync(new URL(`${name}${night ? '-night' : ''}.png`, folder), file)
    console.log(`${name}${night ? '-night' : ''}.png: ${file.length} bytes`)
    await page.close()
  }
}
await browser.close()
copyFileSync(fileURLToPath(import.meta.resolve('@fontsource/chewy/files/chewy-latin-400-normal.woff2')), new URL('chewy.woff2', folder))
