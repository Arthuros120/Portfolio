import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Database } from '../../server/database/client'
import { packResources } from '../../modules/resources/list'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The screen "Ressources" (Spec 30, issue 259), with the real files, which this build holds.

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

test('gives each file under the name its card shows, in the language and the theme chosen', async ({ page }) => {
  await enter(page, '/admin/ressources')
  const banner = page.getByRole('listitem').filter({ hasText: 'Bannière LinkedIn' })
  await expect(banner.getByText('banniere-fr-clair.png')).toBeVisible()
  await page.getByRole('button', { name: 'English' }).click()
  await page.getByRole('button', { name: 'Sombre' }).click()
  await page.getByLabel('Avec l’adresse du site').check()
  await expect(banner.getByText('banniere-en-sombre-avec-adresse.png')).toBeVisible()
  // One file for both languages and themes.
  await expect(page.getByText('carte-de-visite.pdf')).toBeVisible()
  // Without the CVs, which are printed after this build.
  await expect(page.getByText('Fichier absent de cette version')).toHaveCount(4)

  const [download] = await Promise.all([page.waitForEvent('download'), banner.getByRole('link', { name: /en PNG/ }).click()])
  expect(download.suggestedFilename()).toBe('banniere-en-sombre-avec-adresse.png')
  const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: /tout le kit/ }).click()])
  expect(archive.suggestedFilename()).toBe('kit-de-marque-arthur-hamelin.zip')
})

test('downloads every file of the list, and holds none at a public address', async ({ page, playwright }) => {
  await enter(page, '/admin/ressources')
  await expect(page.getByRole('heading', { name: /Kit de marque/ })).toBeVisible()
  const { files } = packResources('.')
  const visitor = await playwright.request.newContext({ baseURL: 'http://localhost:4173' })
  for (const [id, { name, content }] of files) {
    const answer = await page.request.get(`/api/admin/resources/${id}`)
    expect(answer.status(), id).toBe(200)
    expect((await answer.body()).equals(content), id).toBe(true)
    if (!name.endsWith('.webp')) expect(answer.headers()['content-disposition']).toBe(`attachment; filename="${name}"`)
  }
  expect((await visitor.get('/api/admin/resources')).status()).toBe(401)
  expect((await visitor.get('/api/admin/resources/logo-clair-svg')).status()).toBe(401)
  for (const address of ['/resources/logo-clair.svg', '/logo-clair.svg', '/kit-de-marque-arthur-hamelin.zip']) expect((await visitor.get(address)).status(), address).toBe(404)
  await visitor.dispose()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`shows its pictures without axe violation in the ${colorScheme} theme, on a computer and on a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await enter(page, '/admin/ressources')
    await page.getByRole('button', { name: /^Bandeaux de page/ }).click()
    await expect(page.getByRole('img', { name: '404, cap perdu' })).toBeVisible()
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 })
      // Down to the end, so that every lazy picture is asked for.
      await page.evaluate(async () => {
        for (let top = 0; top < document.documentElement.scrollHeight; top += 400) {
          scrollTo({ top, behavior: 'instant' })
          await new Promise(resolve => requestAnimationFrame(resolve))
        }
      })
      await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('main img')].every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true)
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
