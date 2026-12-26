import { expect, test } from '@playwright/test'
import type { Browser } from '@playwright/test'

// The private area costs the public pages nothing (Spec 21, “Rendering and headers”): the same files, bytes, requests
// and cookies whether it is on (port 4173) or off (4174), and nothing of its code in them.

/** What a page loads: each address with its size, and the cookies left behind. */
interface Weight { files: string[], cookies: string[], code: string }

/**
 * Loads a page as a first visit.
 * @param browser The browser.
 * @param origin The server.
 * @param path The page.
 * @returns What it loaded.
 */
async function weigh(browser: Browser, origin: string, path: string): Promise<Weight> {
  const context = await browser.newContext()
  const page = await context.newPage()
  const answers: Promise<{ file: string, text: string }>[] = []
  page.on('response', (response) => {
    answers.push(response.body().then(body => ({ file: `${response.url().replace(origin, '')} ${body.length}`, text: /\.js/.test(response.url()) ? body.toString() : '' })))
  })
  await page.goto(`${origin}${path}`, { waitUntil: 'networkidle' })
  const loaded = await Promise.all(answers)
  const cookies = (await context.cookies()).map(({ name }) => name)
  await context.close()
  return { files: loaded.map(({ file }) => file).sort(), cookies, code: loaded.map(({ text }) => text).join('\n') }
}

for (const path of ['/mentions-legales', '/en']) {
  test(`${path} is the same with and without the private area`, async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'the files do not depend on the browser')
    const [on, off] = await Promise.all([weigh(browser, 'http://localhost:4173', path), weigh(browser, 'http://localhost:4174', path)])
    expect(on.files.length).toBeGreaterThan(3)
    expect(on.files).toEqual(off.files)
    expect(on.cookies).toEqual(off.cookies)
    expect(on.code).not.toMatch(/api\/admin|simplewebauthn|PublicKeyCredential/)
  })
}
