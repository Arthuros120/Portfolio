import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { sql } from 'drizzle-orm'
import * as boards from '../../server/database/boardData'
import { applicationContacts, applications, contacts } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The applications on their screens (Spec 28), with a real session. The refusals of the routes are in
// test/server/applications.test.ts.

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

/** Fills the database with the made-up applications of the boards. */
async function fill() {
  await database!.insert(contacts).values(boards.boardContacts)
  await database!.insert(applications).values(boards.boardApplications)
  await database!.insert(applicationContacts).values(boards.boardApplicationContacts)
}

test('the first application, from the keyboard', async ({ page }) => {
  const outside: string[] = []
  page.on('request', request => !request.url().startsWith('http://localhost:4173') && !/^(?:data|blob):/.test(request.url()) && outside.push(request.url()))
  await enter(page, '/admin/candidatures')
  await expect(page.getByRole('heading', { name: 'Aucune candidature pour l’instant' })).toBeVisible()
  await expect(page.getByRole('searchbox')).toHaveCount(0)

  await page.keyboard.press('c')
  const job = page.getByRole('textbox', { name: 'Poste', exact: true })
  await expect(job).toBeFocused()
  await job.fill('Chef de projet IT')
  await page.getByRole('textbox', { name: 'Entreprise' }).fill('Entreprise A')
  const address = page.getByRole('textbox', { name: 'Adresse de l’offre' })
  await address.fill('javascript:alert(1)')
  await address.press('Enter')
  await expect(page.getByRole('table')).toHaveCount(0)
  await address.fill('https://entreprise-a.example/offre')
  await address.press('Enter')
  await expect(page.getByText('« Chef de projet IT » est ajoutée, « À préparer ».')).toBeVisible()
  await expect(page.getByRole('row').nth(1)).toContainText('Chef de projet ITEntreprise AÀ préparerPas encoreAucunAucune')
  await expect(page.getByRole('button', { name: /^À préparer/ })).toHaveText('À préparer1')
  await expect(job).toBeFocused()
  await expect(job).toHaveValue('')
  expect(outside).toEqual([])
})

test('search, filters and next pages', async ({ page }) => {
  await fill()
  await database!.execute(sql`insert into applications (job_title, company) select 'Poste ' || number, 'Entreprise Z' from generate_series(1, 12) as number`)
  await enter(page, '/admin/candidatures')
  await expect(page.getByText('20 candidatures affichées sur 26')).toBeVisible()
  await page.getByRole('button', { name: 'Suivantes' }).click()
  await expect(page.getByText('26 candidatures affichées sur 26')).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(27)
  await expect(page.getByRole('button', { name: 'Suivantes' })).toHaveCount(0)

  await page.locator('body').press('/')
  const search = page.getByRole('searchbox')
  await expect(search).toBeFocused()
  await search.fill('cabinet')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: /^Entretien/ }).click()
  await expect(page).toHaveURL('/admin/candidatures?statut=interview')
  await expect(page.getByText('Rien pour « cabinet » dans « Entretien ».')).toBeVisible()
  await page.getByRole('button', { name: 'Tout afficher' }).click()
  await expect(page.getByText('20 candidatures affichées sur 26')).toBeVisible()
  await expect(search).toHaveValue('')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violation in the ${colorScheme} theme, on a computer and at 320 px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await fill()
    await enter(page, '/admin/candidatures')
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await expect(page.getByRole(width > 700 ? 'table' : 'list', { name: 'Candidatures', exact: true })).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
