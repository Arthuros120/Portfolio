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
  // It opens at once, already filled.
  await expect(page.getByRole('heading', { name: `Lettre pour ${free.company}` })).toBeVisible()
  await expect(page.getByLabel('Accroche')).toHaveValue(new RegExp(free.company))
  await page.getByRole('main').getByRole('link', { name: 'Lettres' }).click()
  await expect(page.getByRole('row')).toHaveCount(5)

  await page.getByRole('searchbox').fill(free.company)
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('button', { name: `Dupliquer la lettre pour ${free.company}` }).click()
  await dialog.getByLabel('Chercher une candidature').fill(other.company)
  await dialog.getByRole('button', { name: `Choisir ${other.jobTitle}, ${other.company}` }).click()
  await expect(page.getByRole('heading', { name: `Lettre pour ${other.company}` })).toBeVisible()
  expect(await database!.$count(letters)).toBe(5)

  await page.getByRole('main').getByRole('link', { name: 'Lettres' }).click()
  await page.getByRole('button', { name: /^Envoyées/ }).click()
  await expect(page).toHaveURL('/admin/lettres?etat=sent')
  await expect(page.getByRole('row')).toHaveCount(2)
  await page.getByRole('link', { name: 'Agence E' }).click()
  await expect(page).toHaveURL(`/admin/lettres/${boards.boardLetters[2]!.id}`)
  await page.getByRole('main').getByRole('link', { name: /^Agence E/ }).click()
  await expect(page).toHaveURL(`/admin/candidatures/${boards.applicationId(5)}`)
})

const LETTER = `/admin/lettres/${boards.boardLetters[0]!.id}`
const PRINT = 'Imprimer ou enregistrer en PDF'

/**
 * Reads the letter of the tests in the database.
 * @returns Its row.
 */
const readLetter = async () => (await database!.select().from(letters).where(eq(letters.id, boards.boardLetters[0]!.id!)))[0]!

test('a letter is written, printed on one page and marked as sent', async ({ page }) => {
  // The dialog of the browser would hold the page: the test only counts how many times it is asked for.
  await page.addInitScript(() => {
    window.print = () => document.documentElement.setAttribute('data-printed', String(Number(document.documentElement.dataset.printed ?? 0) + 1))
  })
  // Its subject is then the default one, which follows the language.
  await database!.update(applications).set({ offerReference: null }).where(eq(applications.id, boards.applicationId(1)))
  await enter(page, LETTER)
  const print = page.getByRole('button', { name: PRINT })
  await expect(print).toHaveAttribute('aria-disabled', 'true')
  await page.getByLabel('Motivation').fill('Les transports publics me servent chaque jour.')
  await expect(page.locator('.letter')).toContainText('Les transports publics')
  // A fact goes where the cursor was.
  await page.getByRole('button', { name: 'Insérer : Disponible à partir du 2 avril 2027' }).click()
  await expect(page.getByLabel('Motivation')).toHaveValue('Les transports publics me servent chaque jour. Disponible à partir du 2 avril 2027')
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByLabel('Objet')).toHaveValue('Application for the position of chef de projet IT')
  await expect(page.getByLabel('Formule d’appel')).toHaveValue('Dear Hiring Manager,')
  await page.getByRole('button', { name: 'Français' }).click()
  await expect(page.getByLabel('Formule d’appel')).toHaveValue('Madame, Monsieur,')
  await expect(print).toHaveAttribute('aria-disabled', 'false')
  // At once: what is typed is saved before the page opens.
  await page.getByLabel('Conclusion').fill('À bientôt.')
  await print.click()
  await expect(page).toHaveURL(`${LETTER}/imprimer`)
  await expect(page.locator('html')).toHaveAttribute('data-printed', '1')
  await expect(page).toHaveTitle('arthur-hamelin-lettre-entreprise-a-chef-de-projet-it')
  await expect(page.locator('.letter')).toContainText('À bientôt.')
  expect(await readLetter()).toMatchObject({ state: 'exported', paragraphs: [expect.anything(), expect.anything(), expect.stringContaining('Disponible à partir'), 'À bientôt.'] })

  await page.getByRole('link', { name: 'Retour à la lettre' }).click()
  await page.getByRole('button', { name: 'Marquer envoyée' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Marquer envoyée' }).click()
  await expect(page.getByRole('main').getByText('Envoyée', { exact: true })).toBeVisible()
  // Changed after it left, it is a draft again.
  await page.getByLabel('Conclusion').fill('À très bientôt.')
  await expect(page.getByRole('main').getByText('Brouillon', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Supprimer' }).click()
  await page.getByRole('button', { name: 'Supprimer la lettre' }).click()
  await expect(page).toHaveURL('/admin/lettres')
  await expect(page.getByRole('row')).toHaveCount(3)
})

for (const style of ['site', 'plain'] as const) {
  test(`a letter that fills its page prints on one, and a longer one is refused (${style})`, async ({ page }) => {
    await page.addInitScript(() => (window.print = () => {}))
    // Every field at its bound but the body, which stops where the page does.
    const long = { style, greeting: 'Madame la directrice, '.repeat(6).slice(0, 120), subject: 'Candidature au poste de chef de projet '.repeat(4).slice(0, 140), closing: 'Je vous prie d’agréer mes salutations. '.repeat(8).slice(0, 300) }
    await database!.update(letters).set({ ...long, paragraphs: ['', '', 'Une phrase de motivation. '.repeat(30).slice(0, 750), ''] }).where(eq(letters.id, boards.boardLetters[0]!.id!))
    await enter(page, LETTER)
    const print = page.getByRole('button', { name: PRINT })
    await page.getByLabel('Parcours').fill('Une phrase du parcours. '.repeat(62).slice(0, 1_500))
    await page.getByLabel('Accroche').fill('Une phrase d’accroche. '.repeat(65).slice(0, 1_500))
    await expect(page.getByText(/^Trop longue d’environ \d+ lignes/)).toBeVisible()
    await expect(print).toHaveAttribute('aria-disabled', 'true')
    // Shortened a line at a time, until it just fits.
    for (let length = 2_920; length > 0 && await print.getAttribute('aria-disabled') === 'true'; length -= 80) {
      await page.getByLabel('Parcours').fill('Une phrase du parcours. '.repeat(62).slice(0, Math.max(0, length - 1_500)))
      await page.getByLabel('Accroche').fill('Une phrase d’accroche. '.repeat(65).slice(0, Math.min(length, 1_500)))
      await page.evaluate(() => new Promise(requestAnimationFrame))
    }
    await expect(page.getByText(/il reste environ [0-3] ligne/)).toBeVisible()
    await print.click()
    await expect(page).toHaveURL(`${LETTER}/imprimer`)
    await expect(page.locator('.letter')).toBeVisible()
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1')
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
    // Its text can be selected and copied: the typefaces come with their characters.
    expect(pdf).toContain('/ToUnicode')
    if (process.env.SHOTS) await page.pdf({ preferCSSPageSize: true, path: `${process.env.SHOTS}/letter-${style}.pdf` })
  })
}

test('a save whose answer was lost goes on, and a letter changed elsewhere is not overwritten', async ({ page }) => {
  await enter(page, LETTER)
  const saves = '**/api/admin/letters/*'
  await page.route(saves, async (route) => {
    if (route.request().method() !== 'PUT') return route.fallback()
    // The server takes it, and the answer never comes.
    await route.fetch()
    await route.abort()
  })
  const motivation = page.getByLabel('Motivation')
  await motivation.fill('Première version.')
  await expect(page.getByText('Pas enregistré. Ton texte est toujours là')).toBeVisible()
  await page.unroute(saves)
  await motivation.fill('Deuxième version.')
  await expect(page.getByText('Pas enregistré. Ton texte est toujours là')).toHaveCount(0)
  expect((await readLetter()).paragraphs[2]).toBe('Deuxième version.')

  await database!.update(letters).set({ paragraphs: ['', '', 'Écrit ailleurs.', ''] }).where(eq(letters.id, boards.boardLetters[0]!.id!))
  await motivation.fill('Troisième version.')
  await expect(page.getByText('Cette lettre a changé ailleurs.')).toBeVisible()
  await expect(motivation).toHaveValue('Troisième version.')
  await page.getByRole('button', { name: 'Recharger la lettre' }).click()
  await expect(motivation).toHaveValue('Écrit ailleurs.')
  expect((await readLetter()).paragraphs[2]).toBe('Écrit ailleurs.')
})

test('the model proposes a first draft, which leaves once it is read', async ({ page }) => {
  await page.addInitScript(() => (window.print = () => {}))
  await database!.update(applications).set({ offerText: 'Un poste à Nantes.' }).where(eq(applications.id, boards.applicationId(1)))
  const asked: unknown[] = []
  await page.route('**/api/admin/letters/*/draft', async (route) => {
    asked.push(route.request().postDataJSON())
    if (asked.length === 1) return route.fulfill({ status: 502, json: { data: { refusal: 'failed' } } })
    const drafted = { subject: 'Candidature proposée', paragraphs: ['Accroche.', 'Parcours.', 'Motivation.', 'Conclusion.'], draftedByModel: true, reviewed: false }
    await database!.update(letters).set(drafted).where(eq(letters.id, boards.boardLetters[0]!.id!))
    await route.fulfill({ json: {} })
  })
  await enter(page, LETTER)
  await page.getByLabel('Motivation').fill('Mes mots.')
  await page.getByRole('button', { name: 'Proposer un premier jet' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Le texte de l’offre')).toHaveValue('Un poste à Nantes.')
  await expect(dialog.getByText('Le nom et l’adresse de Camille Martin')).toBeVisible()
  await expect(dialog.getByText('Il remplace l’objet et les paragraphes déjà écrits.')).toBeVisible()
  await dialog.getByLabel('Le texte de l’offre').fill('Une autre offre.')
  const propose = dialog.getByRole('button', { name: 'Proposer le premier jet' })
  await propose.click()
  await expect(dialog.getByRole('alert')).toContainText('Ta lettre n’a pas changé')
  expect((await readLetter()).paragraphs[2]).toBe('Mes mots.')
  await propose.click()
  await expect(dialog).toHaveCount(0)
  expect(asked).toEqual(Array(2).fill({ offer: 'Une autre offre.', readAt: expect.any(String) }))

  await expect(page.getByLabel('Objet')).toHaveValue('Candidature proposée')
  await expect(page.getByText('Brouillon proposé par l’IA : à relire.')).toBeVisible()
  const print = page.getByRole('button', { name: PRINT })
  await expect(print).toHaveAttribute('aria-disabled', 'true')
  await page.getByLabel('Motivation').fill('Motivation corrigée.')
  await page.getByLabel('J’ai relu et corrigé').check()
  await expect(page.getByText('Brouillon proposé par l’IA : à relire.')).toHaveCount(0)
  await print.click()
  await expect(page).toHaveURL(`${LETTER}/imprimer`)
  expect(await readLetter()).toMatchObject({ reviewed: true, state: 'exported', paragraphs: ['Accroche.', 'Parcours.', 'Motivation corrigée.', 'Conclusion.'] })
})

test('the letter opens from its application, which gets one if it has none', async ({ page }) => {
  await enter(page, `/admin/candidatures/${boards.applicationId(1)}`)
  await page.getByRole('listitem').getByRole('link', { name: 'Ouvrir la lettre' }).click()
  await expect(page).toHaveURL(LETTER)
  await database!.delete(letters)
  await page.goto(`/admin/candidatures/${boards.applicationId(1)}`)
  await expect(page.getByRole('button', { name: 'Lettre', exact: true })).toBeVisible()
  await page.keyboard.press('l')
  await expect(page.getByLabel('Motivation')).toBeVisible()
  expect(await database!.$count(letters)).toBe(1)
})

test('the text of the letter goes into the e-mail of the application', async ({ page }) => {
  await database!.update(applications).set({ sentAt: null, status: 'to-prepare' }).where(eq(applications.id, boards.applicationId(1)))
  await enter(page, `/admin/candidatures/${boards.applicationId(1)}/ecrire`)
  const copy = page.getByRole('button', { name: 'Reprendre le texte de la lettre' })
  await expect(copy).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByText('La motivation de la lettre est à écrire.')).toBeVisible()
  await database!.update(letters).set({ paragraphs: ['Première.', '', 'Motivé.', ''] }).where(eq(letters.id, boards.boardLetters[0]!.id!))
  await page.reload()
  await page.getByLabel('Ton message').fill('Bonjour.')
  await copy.click()
  await copy.click()
  await expect(page.getByLabel('Ton message')).toHaveValue('Bonjour.\n\nPremière.\n\nMotivé.')
})

test('a lost connection loses no text', async ({ page }) => {
  await enter(page, LETTER)
  const saves = '**/api/admin/letters/*'
  await page.route(saves, route => route.request().method() === 'PUT' ? route.abort() : route.fallback())
  await page.getByLabel('Motivation').fill('Écrit sans connexion.')
  await expect(page.getByText('Pas enregistré. Ton texte est toujours là')).toBeVisible()
  // Another screen would lose it: the letter stays.
  await page.getByRole('main').getByRole('link', { name: 'Lettres' }).click()
  await expect(page.getByLabel('Motivation')).toHaveValue('Écrit sans connexion.')
  await expect(page).toHaveURL(LETTER)
  await page.unroute(saves)
  // By itself, without a click.
  await page.evaluate(() => dispatchEvent(new Event('online')))
  await expect(page.getByText('Pas enregistré. Ton texte est toujours là')).toHaveCount(0)
  expect((await readLetter()).paragraphs[2]).toBe('Écrit sans connexion.')
  await page.reload()
  await expect(page.getByLabel('Motivation')).toHaveValue('Écrit sans connexion.')
})

test('a connection that comes back during a failing save still saves the text', async ({ page }) => {
  await enter(page, LETTER)
  const saves = '**/api/admin/letters/*'
  const { promise: isOver, resolve: fail } = Promise.withResolvers<true>()
  const asked = page.waitForRequest(request => request.method() === 'PUT')
  let failures = 0
  await page.route(saves, async (route) => {
    if (route.request().method() !== 'PUT' || failures++) return route.fallback()
    await isOver
    await route.abort()
  })
  await page.getByLabel('Motivation').fill('Écrit pendant la coupure.')
  await asked
  await page.evaluate(() => dispatchEvent(new Event('online')))
  fail(true)
  await expect.poll(async () => (await readLetter()).paragraphs[2]).toBe('Écrit pendant la coupure.')
  await expect(page.getByText('Pas enregistré. Ton texte est toujours là')).toHaveCount(0)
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
    await page.goto(LETTER)
    await expect(page.getByText(/^Tient sur une page/)).toBeVisible()
    await check('letter-editor')
    await page.getByRole('button', { name: 'Proposer un premier jet' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await check('letter-drafting')
    await database!.update(letters).set({ draftedByModel: true })
    await page.reload()
    await expect(page.getByText('Brouillon proposé par l’IA : à relire.')).toBeVisible()
    await check('letter-drafted')
    await page.goto(`${LETTER}/imprimer`)
    await expect(page.getByText('Cette lettre n’est pas prête à partir')).toBeVisible()
    await check('letter-print')
    await page.goto('/admin/lettres')
    await database!.delete(letters)
    await page.reload()
    await expect(page.getByText('Aucune lettre pour l’instant')).toBeVisible()
    await check('letters-empty')
  })
}
