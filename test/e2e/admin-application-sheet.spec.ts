import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { eq } from 'drizzle-orm'
import * as boards from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, contacts } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The sheet of an application on its screen (Spec 28), with a real session. What the routes refuse is in
// test/server/applicationSheet.test.ts.

let database: Database | null
const ID = boards.applicationId(6)

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
  await database!.insert(contacts).values(boards.boardContacts)
  await database!.insert(applications).values(boards.boardApplications)
  await database!.insert(applicationContacts).values(boards.boardApplicationContacts)
  await database!.insert(applicationEvents).values({ applicationId: ID, type: 'created', happensAt: new Date('2026-12-19T09:00:00+01:00') })
})

test.afterEach(async () => {
  await database?.$client.end()
})

/**
 * Finds the steps of the trail.
 * @param page The page.
 * @returns The steps, the newest first.
 */
const steps = (page: Page) => page.locator('section', { has: page.getByRole('heading', { name: 'Historique' }) }).getByRole('listitem')

test('from the sending to the deletion', async ({ page }) => {
  await enter(page, `/admin/candidatures/${ID}`)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Product owner')

  // Nothing is sent yet: the card asks for the letter, and lets him say it already left.
  const next = page.getByRole('region', { name: 'À faire maintenant' })
  await expect(next.getByRole('heading')).toHaveText('Écrire ta lettre')
  await next.getByRole('button', { name: 'Je l’ai déjà envoyée' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('radio', { name: 'Envoyée' })).toBeChecked()
  await dialog.getByLabel('Envoyée par').selectOption('Site carrière')
  await dialog.getByLabel('CV envoyé').selectOption('Style sobre (ATS), complet, en français')
  await expect(dialog.getByLabel('À faire')).toHaveValue('Relancer')
  // Eight days ago, so that the follow-up is due.
  const day = new Date(Date.now() - 8 * 86_400_000).toISOString().slice(0, 10)
  await dialog.getByLabel('Le', { exact: true }).first().fill(day)
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Style sobre (ATS), complet, en français')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Statut actuel : Envoyée' })).toBeVisible()
  await expect(next.getByRole('heading')).toHaveText('Relancer Morgan Roux')
  await expect(next).toContainText('Envoyée il y a 8 jours, toujours sans réponse.')

  // It left by the career site: the follow-up is sent there, and noted here.
  await next.getByRole('button', { name: 'J’ai relancé' }).click()
  await dialog.getByRole('button', { name: 'Noter la relance' }).click()
  await expect(steps(page).first()).toContainText('Relance envoyée')
  await expect(next.getByRole('heading')).toHaveText('En attente de leur réponse')
  await expect(page.getByRole('definition').filter({ hasText: 'Dernière relance, le' })).toBeVisible()

  // What is done seldom stands behind “Autres actions”; a step of the crossing marks a status.
  const others = page.getByRole('button', { name: 'Autres actions' })
  await others.click()
  await page.keyboard.press('Escape')
  await expect(others).toBeFocused()
  await expect(others).toHaveAttribute('aria-expanded', 'false')
  await others.click()
  await page.getByRole('menuitem', { name: 'Ajouter un entretien' }).click()
  await dialog.getByLabel('Le', { exact: true }).fill('2099-01-06')
  await dialog.getByLabel('À', { exact: true }).fill('10:00')
  await dialog.getByRole('button', { name: 'Ajouter' }).click()
  await expect(steps(page).first()).toContainText('Entretien06/01/2099 à 10:00 · en visio, avec Morgan Roux')
  await expect(page.getByRole('definition').filter({ hasText: 'Visio, le 06/01/2099 à 10:00' })).toBeVisible()
  // A status that says it all is marked at once, and taken back from the line that says so.
  await page.getByRole('button', { name: 'Marquer : Proposition' }).click()
  const toast = page.getByRole('status').filter({ hasText: 'Marquée : Proposition.' })
  await expect(toast).toBeVisible()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Statut actuel : Proposition' })).toBeVisible()
  await expect(steps(page).filter({ hasText: 'Proposition' })).toHaveCount(1)
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/toast.png` })
  await toast.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Annulé.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Statut actuel : Entretien' })).toBeVisible()
  await expect(steps(page).filter({ hasText: 'Proposition' })).toHaveCount(0)
  // How it ended must be told: “Terminée” still asks.
  await page.getByRole('button', { name: 'Marquer : Terminée' }).click()
  await expect(dialog.getByRole('radio', { name: 'Terminée' })).toBeChecked()
  await page.keyboard.press('Escape')

  await others.click()
  await page.getByRole('menuitem', { name: 'Supprimer la candidature' }).click()
  await dialog.getByRole('button', { name: 'Supprimer la candidature' }).click()
  await expect(page).toHaveURL('/admin/candidatures')
  expect(await database!.$count(applications, eq(applications.id, ID))).toBe(0)
})

test('the text of an offer is text, and the notes save themselves', async ({ page }) => {
  await enter(page, `/admin/candidatures/${ID}`)
  await page.getByRole('button', { name: 'Modifier', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const html = '<img src=x onerror="document.title=\'pwned\'"><b>Poste</b>'
  await dialog.getByLabel('Texte de l’annonce').fill(html)
  await dialog.getByLabel('Lien de l’annonce').fill('https://entreprise-f.example/offre')
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('link', { name: 'entreprise-f.example/offre' })).toHaveAttribute('rel', 'noopener noreferrer')
  await page.getByRole('button', { name: 'Relire' }).click()
  await expect(dialog.getByText(html)).toBeVisible()
  await expect(dialog.locator('img')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Fermer' }).click()

  // The site refuses once: the text stays, and leaves again when he asks.
  await page.route(`**/api/admin/applications/${ID}`, route => route.request().method() === 'PATCH' ? route.fulfill({ status: 500, json: {} }) : route.fallback())
  const notes = page.getByRole('textbox', { name: 'Notes' })
  await notes.fill('Rappeler en janvier.')
  await expect(page.getByText('Pas enregistré.')).toBeVisible()
  await expect(notes).toHaveValue('Rappeler en janvier.')
  await page.unrouteAll()
  await page.getByRole('button', { name: 'Réessayer' }).click()
  await expect(page.getByText('Pas enregistré.')).toHaveCount(0)
  await notes.fill('Rappeler en février.')
  // At once, before the pause that saves them.
  await page.getByRole('main').getByRole('link', { name: 'Candidatures' }).click()
  await expect.poll(async () => (await database!.select({ notes: applications.notes }).from(applications).where(eq(applications.id, ID)))[0]!.notes).toBe('Rappeler en février.')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violation on the sheet and in its dialogs in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await enter(page, `/admin/candidatures/${ID}`)
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 })
      for (const name of [null, 'Autres actions', 'Marquer : Envoyée', 'Ajouter un entretien', 'Modifier la candidature', 'Supprimer la candidature']) {
        // The last three stand behind “Autres actions”, which the first of them leaves open.
        const isBehind = name && !/^(?:Autres|Marquer)/.test(name)
        if (isBehind) await page.getByRole('button', { name: 'Autres actions' }).click()
        if (name) await page.getByRole(isBehind ? 'menuitem' : 'button', { name }).click()
        else await expect(page.getByRole('heading', { name: 'L’annonce' })).toBeVisible()
        // An open menu holds the focus and hides the page from assistive technology, as a dialog does; axe knows that
        // of a dialog only, and takes the hidden page for one that can still be focused.
        const skipped = name === 'Autres actions' ? ['aria-hidden-focus'] : []
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).disableRules(skipped).analyze()
        expect(violations.map(({ id, nodes }) => `${name} ${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${colorScheme}-${width}-${name ?? 'sheet'}.png`, fullPage: false })
        if (name) await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        await expect(page.getByRole('menu')).toHaveCount(0)
      }
    }
  })
}
