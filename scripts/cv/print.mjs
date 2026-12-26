// Prints the eight CVs of the build in `.output` to PDF (Spec 23, issue 246), with the browser of the tests. The build
// must hold the print pages: `PRINT_PAGES=true pnpm build`. Writes `.cv/`: the files, their manifest, and the text each
// sheet showed, which check.mjs looks for in the PDF.
// Usage: node scripts/cv/print.mjs
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { CV_FILES } from '../../shared/cv/files.ts'
import { SITE_URL } from '../../shared/seo.ts'
import { DATA, DOCUMENTS, EXPECTED, FILES, MANIFEST, PRINTED } from './folder.mjs'
import { countPages, withInformation } from './pdf.mjs'

const PORT = 4180
const ORIGIN = `http://127.0.0.1:${PORT}`

/**
 * Waits for the server of the site.
 * @returns {Promise<void>} Once it answers; an error after ten seconds.
 */
async function waitForServer() {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await fetch(`${ORIGIN}/robots.txt`).then(answer => answer.ok, () => false)) return
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('The server of .output did not start')
}

/**
 * Draws the photo again at the size it is printed, as a light JPEG: Chromium keeps such a file as it is, and would swell
 * any other kind. What the camera wrote in the photo (place, date, device) is left behind.
 * @param {import('@playwright/test').Page} page The page of the CV.
 * @returns {Promise<void>} Once it is replaced; an error when the photo cannot be read.
 */
async function lightenPhoto(page) {
  for (const photo of await page.locator('.cv img').all()) {
    await photo.evaluate(async (image) => {
      await image.decode()
      // Three times the size on the page: 288 dots per inch.
      const side = image.clientWidth * 3
      const canvas = Object.assign(document.createElement('canvas'), { width: side, height: side })
      const crop = Math.min(image.naturalWidth, image.naturalHeight)
      canvas.getContext('2d').drawImage(image, (image.naturalWidth - crop) / 2, (image.naturalHeight - crop) / 2, crop, crop, 0, 0, side, side)
      image.src = canvas.toDataURL('image/jpeg', 0.88)
      await image.decode()
    })
  }
}

/**
 * Reads what the page says of the CV, for the information of the PDF.
 * @param {import('@playwright/test').Page} page The page of the CV.
 * @returns {Promise<Record<string, string>>} The information.
 */
async function readInformation(page) {
  /**
   * Reads a `meta` of the page.
   * @param {string} name Its name.
   * @returns {Promise<string>} Its content.
   */
  const meta = async name => await page.locator(`meta[name=${name}]`).getAttribute('content') ?? ''
  const site = new URL(SITE_URL).host
  return { Title: await page.title(), Author: await meta('author'), Subject: await meta('description'), Keywords: await meta('keywords'), Creator: site, Producer: site }
}

/**
 * Prints one CV.
 * @param {import('@playwright/test').Browser} browser The browser.
 * @param {import('../../shared/cv/files.ts').CvFile} file The CV.
 * @returns {Promise<{ entry: object, text: string, document: object }>} Its line of the manifest, the text of its sheets, and
 * what they are drawn from.
 */
async function print(browser, file) {
  const page = await browser.newPage({ timezoneId: 'Europe/Paris' })
  const answer = await page.goto(`${ORIGIN}/print/cv/${file.id}`)
  if (!answer?.ok()) throw new Error(`${file.id}: no print page in .output, build with PRINT_PAGES=true`)
  const cv = page.locator('.cv[data-state=ready]')
  await cv.waitFor({ timeout: 20_000 })
  const overflow = Number(await cv.getAttribute('data-overflow'))
  if (overflow > 0) {
    // 96 CSS pixels are 25.4 mm on paper.
    throw new Error(`${file.fileName} is ${overflow} px (${Math.ceil(overflow * 25.4 / 96)} mm) too tall for its page: take something out in \`onePage\` of content/cv.yaml`)
  }
  await lightenPhoto(page)
  const pdf = withInformation(await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }), await readInformation(page))
  const text = await cv.evaluate(element => element.innerText)
  const document = JSON.parse(await page.locator('#cv-document').textContent() ?? '')
  await page.close()
  writeFileSync(`${FILES}/${file.fileName}`, pdf)
  return { entry: { id: file.id, fileName: file.fileName, pages: countPages(pdf), bytes: pdf.length }, text, document }
}

rmSync(PRINTED, { recursive: true, force: true })
for (const folder of [FILES, DATA]) mkdirSync(folder, { recursive: true })
const server = spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' }, stdio: ['ignore', 'ignore', 'inherit'] })
try {
  await waitForServer()
  const browser = await chromium.launch()
  // Every file is tried, so that one run says all there is to correct.
  const results = await Promise.allSettled(CV_FILES.map(file => print(browser, file)))
  await browser.close()
  const errors = results.filter(result => result.status === 'rejected').map(result => result.reason.message)
  if (errors.length) throw new Error(errors.join('\n'))
  const printed = results.map(result => result.value)
  const builtOn = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())
  writeFileSync(MANIFEST, `${JSON.stringify({ builtOn, files: printed.map(({ entry }) => entry) }, null, 2)}\n`)
  writeFileSync(DOCUMENTS, JSON.stringify(Object.fromEntries(printed.map(({ entry, document }) => [entry.id, document]))))
  writeFileSync(EXPECTED, JSON.stringify(Object.fromEntries(printed.map(({ entry, text }) => [entry.id, text]))))
  console.table(printed.map(({ entry }) => entry))
}
catch (error) {
  console.error(process.env.GITHUB_ACTIONS ? error.message.replace(/^/gm, '::error::') : error.message)
  process.exitCode = 1
}
finally {
  server.kill()
}
