import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { passwordSignIns, sessions } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { codeAt, codeStep } from '../../server/utils/oneTimeCode'
import { ADMIN_ENVIRONMENT, plugAuthenticator, prepareAdminDatabase } from './adminArea'

// The password and its six-digit code (Spec 21, flow 8), from the setup to the security screen. The refusals of its
// routes are in test/server/password.test.ts.

const PASSWORD = 'un mot de passe inventé'
const USE_PASSWORD = 'Utiliser un mot de passe et un code'
const HOUR = 60 * 60_000

let database: Database | null

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await plugAuthenticator(page)
})

test.afterEach(async () => {
  await database?.$client.end()
})

/**
 * Computes the code of a key, as the app that holds it does. A code serves once: the last one used is forgotten here,
 * rather than waiting thirty seconds for the next.
 * @param key The key.
 * @returns Its six digits, spaced as Apple shows them.
 */
async function nextCode(key: string): Promise<string> {
  await database!.update(passwordSignIns).set({ lastStep: 0 })
  return codeAt(key, codeStep(Date.now())).replace(/^.../, '$& ')
}

/**
 * Lists what axe finds on the page.
 * @param page The page.
 * @returns The rules broken, with their elements.
 */
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze())
  .violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)

test('sets a password up without any passkey, signs in, confirms with it, then changes it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/admin/setup')
  await page.getByRole('button', { name: USE_PASSWORD }).click()
  await page.getByLabel('Jeton d’installation').fill(ADMIN_ENVIRONMENT.NUXT_ADMIN_SETUP_TOKEN)
  await page.getByLabel('Nouveau mot de passe').fill(PASSWORD)
  const key = (await page.locator('code').textContent())!.replaceAll(' ', '')
  expect(await page.getByRole('link', { name: 'Ouvrir dans mon app' }).getAttribute('href')).toBe(`otpauth://totp/localhost:arthur?secret=${key}&issuer=localhost&algorithm=SHA1&digits=6&period=30`)
  expect(await violations(page)).toEqual([])
  await page.getByLabel('Code à 6 chiffres').fill(await nextCode(key))
  await page.getByRole('button', { name: 'Enregistrer le mot de passe' }).click()
  await expect(page.getByRole('heading', { name: 'Mot de passe enregistré' })).toBeVisible()

  await page.goto('/admin/securite')
  await page.getByRole('button', { name: USE_PASSWORD }).click()
  await page.getByLabel('Mot de passe').fill('un mauvais mot de passe')
  await page.getByLabel('Code à 6 chiffres').fill(await nextCode(key))
  await page.getByRole('button', { name: 'Me connecter' }).click()
  await expect(page.getByRole('alert')).toHaveText('Vérification impossible. Vérifie ton mot de passe, attends le code suivant, puis réessaie.')
  expect(await violations(page)).toEqual([])
  await page.getByLabel('Mot de passe').fill(PASSWORD)
  await page.getByLabel('Code à 6 chiffres').fill(await nextCode(key))
  await page.getByLabel('Code à 6 chiffres').press('Enter')
  const lastEntry = page.getByRole('table', { name: 'Journal' }).locator('tbody tr').first()
  await expect(lastEntry).toContainText('Connexion par mot de passeRéussie')
  // Nothing else opens the area: it cannot be removed.
  await expect(page.getByRole('button', { name: 'Retirer le mot de passe et le code' })).toHaveCount(0)

  await database!.update(sessions).set({ freshAt: new Date(Date.now() - HOUR) })
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click()
  const change = page.getByRole('dialog', { name: 'Mot de passe et code' })
  const newKey = (await change.locator('code').textContent())!.replaceAll(' ', '')
  expect(newKey).not.toBe(key)
  await change.getByLabel('Nouveau mot de passe').fill('un autre mot de passe')
  await change.getByLabel('Code à 6 chiffres').fill(await nextCode(newKey))
  await change.getByRole('button', { name: 'Enregistrer le mot de passe' }).click()
  const check = page.getByRole('dialog', { name: 'C’est bien toi ?' })
  await check.getByRole('button', { name: USE_PASSWORD }).click()
  expect(await violations(page)).toEqual([])
  await check.getByLabel('Mot de passe').fill(PASSWORD)
  // A mistyped code neither ends the session nor gives the change up.
  await check.getByLabel('Code à 6 chiffres').fill('12')
  await check.getByRole('button', { name: 'Confirmer' }).click()
  await expect(check).toBeVisible()
  await check.getByLabel('Code à 6 chiffres').fill(await nextCode(key))
  await check.getByRole('button', { name: 'Confirmer' }).click()
  await expect(lastEntry).toContainText('Mot de passe enregistréRéussi')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // With a passkey, the password can go; the sessions it opened go with it.
  await page.getByRole('button', { name: 'Ajouter une clé' }).click()
  await page.getByLabel('Nom de la clé').fill('MacBook')
  await page.getByLabel('Nom de la clé').press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Retirer le mot de passe et le code' }).click()
  await page.getByRole('button', { name: 'Retirer le mot de passe', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Ta session est terminée' })).toBeVisible()
  expect(await database!.select().from(passwordSignIns)).toHaveLength(0)
})

test('the setup and the security screens hold on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/admin/setup')
  await page.getByRole('button', { name: USE_PASSWORD }).click()
  await expect(page.locator('code')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.goto('/admin')
  await page.getByRole('button', { name: USE_PASSWORD }).click()
  await expect(page.getByLabel('Mot de passe')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
