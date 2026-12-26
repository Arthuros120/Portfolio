import { readdir, readFile, rm } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { and, eq } from 'drizzle-orm'
import * as boards from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, contacts, mails } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { ADMIN_ENVIRONMENT, enter, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// An e-mail written, read again and sent from its screen (Spec 22). The refusals of the server are in
// test/server/sendApplicationMail.test.ts.

const FOLDER = ADMIN_ENVIRONMENT.NUXT_MAIL_FOLDER
const SHEET = `/admin/candidatures/${boards.applicationId(1)}`
let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await rm(FOLDER, { recursive: true, force: true })
  await database!.insert(contacts).values(boards.boardContacts)
  await database!.insert(applications).values(boards.boardApplications)
  await database!.insert(applicationContacts).values(boards.boardApplicationContacts)
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

/**
 * Reads the e-mails given to the transport, without the alerts that a new passkey raises (test/server/auth.test.ts).
 * @returns Their content.
 */
async function caught(): Promise<{ to: { address: string }, subject: string, text: string, headers: Record<string, string> }[]> {
  const files = await readdir(FOLDER).catch(() => [])
  const messages: Awaited<ReturnType<typeof caught>> = await Promise.all(files.map(async file => JSON.parse(await readFile(`${FOLDER}/${file}`, 'utf8'))))
  return messages.filter(({ headers }) => !headers['Auto-Submitted'])
}

/**
 * Writes a follow-up, and waits for its rendering.
 * @param page The page.
 */
async function write(page: Page) {
  await page.getByRole('textbox', { name: 'Ton message' }).fill('Je me permets de revenir vers vous.\n\nLe poste est-il toujours ouvert ?')
  await expect(page.frameLocator('iframe').getByText('Le poste est-il toujours ouvert ?')).toBeVisible()
}

test('a follow-up from the sheet, clicked twice, leaves once', async ({ page }) => {
  const outside: string[] = []
  page.on('request', request => !request.url().startsWith('http://localhost:4173') && !/^(?:data|blob|about):/.test(request.url()) && outside.push(request.url()))
  await enter(page, SHEET)
  await expect(page.getByRole('link', { name: 'Préparer la relance' })).toBeVisible()
  await page.keyboard.press('e')
  await expect(page.getByRole('heading', { level: 1, name: 'Écrire à Camille Martin' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Relance', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await write(page)

  await page.getByRole('button', { name: 'Envoyer…' }).click()
  const dialog = page.getByRole('dialog')
  for (const text of ['Camille Martin', 'camille.martin@entreprise-a.example', 'Relance, en français', 'bonjour@site.example', 'Ce sera le 1er e-mail du jour sur 20.']) await expect(dialog).toContainText(text)
  expect(await caught()).toEqual([])
  await dialog.getByRole('button', { name: 'Confirmer avec ma clé d’accès' }).dblclick()

  await expect(page).toHaveURL(SHEET)
  const sent = await caught()
  expect(sent).toHaveLength(1)
  expect(sent[0]).toMatchObject({ to: { address: 'camille.martin@entreprise-a.example' } })
  await expect(page.getByText('Dernière relance, le')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Préparer la relance' })).toHaveCount(0)
  expect(await database!.select().from(applicationEvents).where(and(eq(applicationEvents.applicationId, boards.applicationId(1)), eq(applicationEvents.type, 'follow-up')))).toHaveLength(1)

  await page.getByRole('link', { name: 'Revoir l’e-mail tel qu’il est parti' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'E-mail à Camille Martin' })).toBeVisible()
  await expect(page.frameLocator('iframe').getByText('Le poste est-il toujours ouvert ?')).toBeVisible()
  expect(outside).toEqual([])
})

test('the draft is kept, a field in brackets stops it, and a test goes to his own address', async ({ page }) => {
  await enter(page, `${SHEET}/ecrire`)
  await write(page)
  await page.getByRole('textbox', { name: 'Ton message' }).fill('Bonjour [prénom]')
  await expect(page.getByText('Il reste un champ entre crochets dans le message.')).toBeVisible()
  await page.getByRole('button', { name: 'Envoyer…' }).click()
  await expect(page.getByRole('alert')).toHaveText('Envoi refusé : il reste un champ entre crochets dans le message.')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Ton message' })).toHaveValue('Bonjour [prénom]')

  await write(page)
  await page.getByRole('button', { name: 'Envoyer un test' }).click()
  await expect(page.getByText(/^Test envoyé à /)).toBeVisible()
  const [message, ...others] = await caught()
  expect(others).toEqual([])
  expect(message!.to.address).not.toContain('entreprise-a')
  expect((await database!.select().from(mails)).map(({ state }) => state)).toEqual(['draft'])
})

test('the e-mail he reads can neither run nor open anything', async ({ page }) => {
  await enter(page, `${SHEET}/ecrire`)
  await page.getByRole('textbox', { name: 'Ton message' }).fill('<img src=x onerror="parent.document.title=1"><b>gras</b>')
  await expect(page.frameLocator('iframe').getByText('<b>gras</b>')).toBeVisible()
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', '')
  // The images and the title typeface of the site load inside the frame, whose origin is its own.
  expect(await page.frameLocator('iframe').locator('img').evaluateAll(images => (images as HTMLImageElement[]).every(({ naturalWidth }) => naturalWidth > 0))).toBe(true)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violation in the ${colorScheme} theme, on a computer and at 320 px`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await enter(page, `${SHEET}/ecrire`)
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 })
      await write(page)
      // The frame is the e-mail itself, checked with the templates (issue 249).
      const { violations } = await new AxeBuilder({ page }).exclude('iframe').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target.join(' ')).join(', ')}`)).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
