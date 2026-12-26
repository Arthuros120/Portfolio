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
  const dialog = page.getByRole('dialog', { name: 'Nouvelle candidature' })
  const job = dialog.getByRole('textbox', { name: 'Poste', exact: true })
  await expect(job).toBeFocused()
  await job.fill('Chef de projet IT')
  await dialog.getByRole('textbox', { name: 'Entreprise' }).fill('Entreprise A')
  const address = dialog.getByRole('textbox', { name: 'Lien de l’annonce' })
  await address.fill('javascript:alert(1)')
  await address.press('Enter')
  await expect(dialog.getByRole('status')).toHaveText('')
  await address.fill('https://entreprise-a.example/offre')
  await dialog.getByText('Ajouter des détails').click()
  await dialog.getByRole('button', { name: 'CDI' }).click()
  await dialog.getByRole('button', { name: 'LinkedIn' }).click()
  await expect(dialog.getByRole('textbox', { name: 'Où l’as-tu trouvée ?' })).toHaveValue('LinkedIn')
  await dialog.getByRole('checkbox', { name: 'En saisir une autre juste après' }).check()
  await address.press('Enter')
  await expect(dialog.getByText('« Chef de projet IT » est ajoutée.')).toBeVisible()
  await expect(job).toBeFocused()
  await expect(job).toHaveValue('')

  // The second one opens its sheet.
  await job.fill('Product owner')
  await dialog.getByRole('textbox', { name: 'Entreprise' }).fill('Entreprise F')
  await dialog.getByRole('checkbox', { name: 'En saisir une autre juste après' }).uncheck()
  await dialog.getByRole('button', { name: 'Ajouter la candidature' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product owner')
  await page.goBack()
  await expect(page.getByRole('rowheader', { name: /^Quand tu veux\s*2$/ })).toBeVisible()
  await expect(page.getByRole('row').nth(3)).toContainText('Chef de projet ITEntreprise A · CDIRien pour l’instantÀ préparer Pas encore envoyée')
  await expect(page.getByRole('button', { name: /^À préparer/ })).toHaveText('À préparer2')
  expect(outside).toEqual([])
})

test('search, filters and next pages', async ({ page }) => {
  await fill()
  await database!.execute(sql`insert into applications (job_title, company) select 'Poste ' || number, 'Entreprise Z' from generate_series(1, 12) as number`)
  await enter(page, '/admin/candidatures')
  await expect(page.getByText('20 candidatures affichées sur 26')).toBeVisible()
  await page.getByRole('button', { name: 'Suivantes' }).click()
  await expect(page.getByText('26 candidatures affichées sur 26')).toBeVisible()
  // 26 applications, the titles of the columns and those of the groups.
  await expect(page.getByRole('row')).toHaveCount(27 + await page.getByRole('rowheader').count())
  await expect(page.getByRole('button', { name: 'Suivantes' })).toHaveCount(0)

  await page.locator('body').press('/')
  const search = page.getByRole('searchbox')
  await expect(search).toBeFocused()
  await search.fill('cabinet')
  await expect(page.getByRole('row')).toHaveCount(3)

  // The status changes from the line.
  await page.getByRole('button', { name: /^Statut de Chef de projet applicatif/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Où en est cette candidature ?' })
  await dialog.getByRole('radio', { name: 'Réponse reçue' }).check()
  await expect(dialog.getByLabel('Prochaine action')).toHaveValue('Répondre')
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('button', { name: 'Statut de Chef de projet applicatif : Réponse reçue. Changer' })).toBeVisible()
  await expect(page.getByRole('rowheader', { name: /^À faire maintenant\s*1$/ })).toBeVisible()

  // A click anywhere on the line opens it.
  await page.getByRole('cell', { name: /^Répondre/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chef de projet applicatif')
  await page.goBack()
  await search.fill('cabinet')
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
      await expect(width > 700 ? page.getByRole('table', { name: 'Candidatures', exact: true }) : page.getByRole('list', { name: /^Candidatures, / }).first()).toBeVisible()
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
