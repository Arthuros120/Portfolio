import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Database } from '../../server/database/client'
import { cvsAnswer } from '../cvsAnswer'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The CV screen (Spec 23, #247). The build of the tests is the one the CVs are printed from, so it holds none: the answer
// with the eight files is made up here, and their download is in test/server/cvs.test.ts.

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

test('says that a version built without its CVs has none', async ({ page }) => {
  await enter(page, '/admin/cv')
  await expect(page.getByText('Aucun CV dans cette version')).toBeVisible()
  await expect(page.getByRole('link', { name: /^Télécharger/ })).toHaveCount(0)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`shows the four files of each language, without axe violation in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.route('**/api/admin/cvs', route => route.fulfill({ json: cvsAnswer() }))
    await enter(page, '/admin/cv')
    const links = page.getByRole('link', { name: /^Télécharger/ })
    await expect(links).toHaveCount(4)
    await expect(links.first()).toHaveAttribute('href', '/api/admin/cvs/site-one-page-fr')
    await expect(page.locator('.cv[data-state=ready]')).toHaveCount(4)
    /**
     * Lists what axe finds on the page.
     * @returns The rules broken, with their elements.
     */
    const violations = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze())
      .violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)
    expect(await violations()).toEqual([])

    await page.getByRole('button', { name: 'English' }).click()
    await expect(page.getByText('arthur-hamelin-cv-ats-full-en.pdf')).toBeVisible()
    await expect(links.last()).toHaveAttribute('download', 'arthur-hamelin-cv-ats-full-en.pdf')
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await violations()).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
}
