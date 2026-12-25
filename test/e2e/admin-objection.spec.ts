import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { eq } from 'drizzle-orm'
import * as boards from '../../server/database/boardData'
import type { Database } from '../../server/database/client'
import { contacts, suppressions } from '../../server/database/schema'
import { prepareAdminDatabase } from './adminArea'

// The page of the objection link (Specs 19, 22 and 29). What the route refuses is in test/server/objections.test.ts.
// Among the tests of the area, whose database it uses.

const UNKNOWN = 'A'.repeat(43)
let database: Database | null

test.beforeEach(async () => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await database!.insert(contacts).values(boards.boardContacts)
})

test.afterEach(async () => {
  await database?.$client.end()
})

/**
 * Gives a contact a token, as an e-mail to that person does.
 * @returns The token.
 */
async function link(): Promise<string> {
  const { hashedObjectionToken } = await import('../../server/utils/objectionToken')
  const token = 'B'.repeat(43)
  await database!.update(contacts).set({ objectionTokenHash: hashedObjectionToken(token) }).where(eq(contacts.id, boards.contactId(1)))
  return token
}

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false })

  test('ten visits change nothing, the button objects, and the link then answers the same', async ({ page }) => {
    const token = await link()
    const before = await database!.$count(contacts)
    for (let visit = 0; visit < 10; visit++) expect((await page.request.get(`/opposition/${token}`)).status()).toBe(200)
    await page.goto(`/opposition/${token}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ne plus recevoir mes e-mails')
    expect(await database!.$count(contacts)).toBe(before)
    await page.getByRole('button', { name: 'Confirmer' }).click()
    await expect(page).toHaveURL('/opposition/done')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('C’est noté, bon vent !')
    expect(await database!.$count(contacts)).toBe(before - 1)
    expect(await database!.$count(suppressions)).toBe(1)
    for (const other of [token, UNKNOWN]) {
      const answer = await page.goto(`/en/opposition/${other}`)
      expect(answer!.status()).toBe(200)
      await page.getByRole('button', { name: 'Confirm' }).click()
      await expect(page).toHaveURL('/en/opposition/done')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Noted, fair winds!')
    }
    expect(await database!.$count(contacts)).toBe(before - 1)
  })
})

test('a mail application objects in one request, without a redirection', async ({ request }) => {
  const answer = await request.post(`/opposition/${await link()}`, { form: { 'List-Unsubscribe': 'One-Click' }, maxRedirects: 0 })
  expect(answer.status()).toBe(200)
  expect(await database!.$count(suppressions)).toBe(1)
})

test('the page keeps its address to itself', async ({ request }) => {
  for (const path of [`/opposition/${UNKNOWN}`, `/en/opposition/${UNKNOWN}`, '/opposition/done', `/%6fpposition/${UNKNOWN}`]) {
    const answer = await request.get(path)
    const headers = answer.headers()
    expect(headers['cache-control'], path).toBe('no-store')
    expect(headers['referrer-policy'], path).toBe('no-referrer')
    expect(headers['x-robots-tag'], path).toContain('noindex')
    expect(headers['content-security-policy'], path).toMatch(/form-action 'self'/)
    expect(headers['content-security-policy'], path).toMatch(/connect-src 'self'(;|$)/)
    const html = await answer.text()
    expect(html, path).toMatch(/<title>[^<]+ · Arthur Hamelin<\/title>/)
    expect(html, path).not.toMatch(/property="og:|name="twitter:|name="description"|rel="canonical"|rel="alternate"|ld\+json/)
  }
  // Another spelling, which the page router would accept, would come without these headers.
  for (const path of [`/Opposition/${UNKNOWN}`, `/EN/opposition/${UNKNOWN}`, '/opposition']) expect((await request.get(path)).status(), path).toBe(404)
  // Nor does it exist while the area is closed.
  expect((await request.get(`http://localhost:4174/opposition/${UNKNOWN}`)).status()).toBe(404)
  expect((await request.post(`http://localhost:4174/opposition/${UNKNOWN}`, { form: { confirm: 'yes' } })).status()).toBe(404)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in the ${colorScheme} theme`, () => {
    test.use({ colorScheme, viewport: { width: 320, height: 700 } })

    test('axe, the CSP and a narrow screen find nothing to say', async ({ page }) => {
      const violations: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') violations.push(message.text())
      })
      for (const path of [`/opposition/${UNKNOWN}`, '/en/opposition/done']) {
        await page.goto(path, { waitUntil: 'networkidle' })
        const { violations: found } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
        expect(found.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
      }
      expect(violations).toEqual([])
    })
  })
}

test('the language and the theme change on the spot, and the token follows', async ({ page }) => {
  await page.goto(`/opposition/${UNKNOWN}`, { waitUntil: 'networkidle' })
  await page.getByRole('link', { name: 'EN, switch to English' }).click()
  await expect(page).toHaveURL(`/en/opposition/${UNKNOWN}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: /theme/i }).click()
  await page.getByRole('button', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
})
