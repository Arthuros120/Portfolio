import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { eq } from 'drizzle-orm'
import * as boards from '../../server/database/boardData'
import { applicationContacts, applications, contacts, letterBlocks, letters } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The letters and their base paragraphs on their screen (Spec 26), with a real session. What the routes refuse is in
// test/server/letters.test.ts.

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
  await database!.insert(contacts).values(boards.boardContacts)
  await database!.insert(applications).values(boards.boardApplications)
  await database!.insert(applicationContacts).values(boards.boardApplicationContacts)
  await database!.insert(letters).values(boards.boardLetters)
  await database!.delete(letterBlocks)
  await database!.insert(letterBlocks).values(boards.boardLetterBlocks)
})

test.afterEach(async () => {
  await database?.$client.end()
})

test('a letter is created for an application, found, and copied for another', async ({ page }) => {
  await enter(page, '/admin/lettres')
  await expect(page.getByRole('row')).toHaveCount(4)
  await page.getByRole('button', { name: 'Nouvelle lettre' }).click()
  const dialog = page.getByRole('dialog')
  // Entreprise A has its letter: it is not offered.
  await dialog.getByLabel('Chercher une candidature').fill('entreprise a')
  await expect(dialog.getByText('Aucune candidature sans lettre ne correspond.')).toBeVisible()
  const [free, other] = [boards.boardApplications[1]!, boards.boardApplications[2]!]
  await dialog.getByLabel('Chercher une candidature').fill(free.company)
  await dialog.getByRole('button', { name: `Choisir ${free.jobTitle}, ${free.company}` }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText(`La lettre pour ${free.company} est créée, en brouillon.`)).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(5)

  await page.getByRole('searchbox').fill(free.company)
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: `Dupliquer la lettre pour ${free.company}` }).click()
  await dialog.getByLabel('Chercher une candidature').fill(other.company)
  await dialog.getByRole('button', { name: `Choisir ${other.jobTitle}, ${other.company}` }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText(`La lettre pour ${other.company} est créée, en brouillon.`)).toBeVisible()
  expect(await database!.$count(letters)).toBe(5)

  await page.getByRole('searchbox').fill('')
  await page.getByRole('button', { name: /^Envoyées/ }).click()
  await expect(page).toHaveURL('/admin/lettres?etat=sent')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('link', { name: 'Agence E' }).click()
  await expect(page).toHaveURL(`/admin/candidatures/${boards.applicationId(5)}`)
})

test('the base paragraphs are written, chosen and deleted', async ({ page }) => {
  await enter(page, '/admin/lettres')
  await page.getByRole('button', { name: 'Modifier le paragraphe Motivation' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nom').fill('Transports')
  await dialog.getByLabel('Texte').fill('Les transports publics, chez [entreprise].')
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Les transports publics, chez [entreprise].')).toBeVisible()

  await page.getByRole('button', { name: /^Paragraphes types/ }).click()
  await expect(page).toHaveURL('/admin/lettres?vue=paragraphes')
  await page.getByRole('button', { name: 'Modifier le paragraphe Candidature spontanée' }).click()
  await dialog.getByLabel('Mettre dans chaque nouvelle lettre').check()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('listitem').filter({ hasText: 'Candidature spontanée' }).getByText('Par défaut')).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: 'Réponse à une offre' }).getByText('Par défaut')).toHaveCount(0)

  await page.getByRole('button', { name: 'Supprimer le paragraphe Transports' }).click()
  await dialog.getByRole('button', { name: 'Supprimer le paragraphe' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Transports')).toHaveCount(0)
  expect(await database!.$count(letterBlocks, eq(letterBlocks.part, 'motivation'))).toBe(0)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every state is accessible and fits a small phone (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 320, height: 800 })
    await enter(page, '/admin/lettres')
    /**
     * Checks what is on the screen: nothing over its right edge, and no fault found by axe.
     * @param name What is shown, for its picture.
     */
    async function check(name: string) {
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${colorScheme}-${name}.png`, fullPage: true })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([])
    }
    await expect(page.getByText('Camille Martin')).toBeVisible()
    await check('letters')
    await page.getByRole('button', { name: 'Dupliquer la lettre pour Entreprise A' }).click()
    await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(5)
    await check('letter-copy')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /^Paragraphes types/ }).click()
    await expect(page.getByRole('heading', { name: 'En anglais' })).toBeVisible()
    await check('letter-blocks')
    await page.getByRole('button', { name: 'Modifier le paragraphe Disponibilité' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await check('letter-block')
    await page.goto('/admin/lettres')
    await database!.delete(letters)
    await page.reload()
    await expect(page.getByText('Aucune lettre pour l’instant')).toBeVisible()
    await check('letters-empty')
  })
}
