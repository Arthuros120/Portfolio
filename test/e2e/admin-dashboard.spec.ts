import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import * as boards from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, contacts } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The dashboard on its screen (Spec 28), with a real session. Its rules are in test/server/dashboard.test.ts.

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

/** Fills the database with the applications of the boards. */
async function fill() {
  await database!.insert(contacts).values(boards.boardContacts)
  await database!.insert(applications).values(boards.boardApplications)
  await database!.insert(applicationContacts).values(boards.boardApplicationContacts)
  await database!.insert(applicationEvents).values({ applicationId: boards.applicationId(5), contactId: boards.contactId(5), type: 'interview', interviewFormat: 'video', happensAt: new Date('2099-01-06T10:00:00+01:00') })
}

test('says what to do first, then the rest, and leads to each status and to a new application', async ({ page }) => {
  await fill()
  await enter(page, '/admin')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bonjour Arthur')
  const first = page.getByRole('region', { name: 'À faire en premier' })
  await expect(first.getByRole('heading', { level: 2 })).toHaveText('Proposer un créneau')
  await first.getByRole('link', { name: 'Chef de projet digital, Entreprise D' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chef de projet digital')
  await page.goBack()
  await expect(page.getByRole('heading', { name: /^Ensuite\s*3$/ })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Relancer : Chef de projet IT, Entreprise A' })).toBeVisible()
  await page.getByRole('link', { name: 'Terminées 4' }).click()
  await expect(page).toHaveURL('/admin/candidatures?statut=closed')
  await expect(page.getByRole('row')).toHaveCount(6)
  await page.goBack()
  await expect(page.getByText(/^Entretien en visio le 06\/01 à \d\d:00$/)).toBeVisible()
  await expect(page.getByRole('list', { name: 'En bref' }).getByRole('link', { name: /CV/ })).toHaveAttribute('href', '/admin/cv')
  await page.keyboard.press('c')
  await expect(page.getByRole('dialog', { name: 'Nouvelle candidature' }).getByRole('textbox', { name: 'Poste', exact: true })).toBeFocused()
})

test('says on the first day that nothing waits, and offers to add an application', async ({ page }) => {
  await enter(page, '/admin')
  await expect(page.getByText('Tu es à jour.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Rien ne t’attend aujourd’hui' })).toBeVisible()
  await page.getByRole('main').getByRole('button', { name: 'Nouvelle candidature' }).last().click()
  await expect(page.getByRole('dialog', { name: 'Nouvelle candidature' })).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`is accessible and fits a small phone (${colorScheme})`, async ({ page }) => {
    await fill()
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await enter(page, '/admin')
    await expect(page.getByRole('heading', { name: 'Où en sont tes candidatures' })).toBeVisible()
    for (const width of [1280, 768, 320]) {
      await page.setViewportSize({ width, height: 800 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dash-${colorScheme}-${width}.png`, fullPage: true })
    }
  })
}
