import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { auditLog, sessions } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { enter, plugAuthenticator, prepareAdminDatabase, SIGN_IN } from './adminArea'

// The security screen (Spec 21, #238), with real passkeys. The refusals of its routes are in test/server/security.test.ts.

const HOUR = 60 * 60_000

let database: Database | null
let unplug: () => Promise<void>

test.beforeEach(async ({ page }) => {
  database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  unplug = await plugAuthenticator(page)
  await enter(page, '/admin/securite')
  await expect(page.getByRole('table', { name: 'Journal' })).toBeVisible()
})

test.afterEach(async () => {
  await database?.$client.end()
})

test('adds a passkey, revokes a session, removes the passkey, then signs out everywhere', async ({ page }) => {
  const panels = { passkeys: page.locator('section', { hasText: 'Clés d’accès' }), sessions: page.locator('section', { hasText: 'Sessions ouvertes' }) }
  const lastEntry = page.getByRole('table', { name: 'Journal' }).locator('tbody tr').first()
  await expect(lastEntry).toContainText('ConnexionRéussie')
  // The site keeps one passkey at least.
  await expect(panels.passkeys.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('button', { name: /^Retirer/ })).toHaveCount(0)

  // Another device: the first one already has its passkey.
  await unplug()
  await plugAuthenticator(page)
  await page.getByRole('button', { name: 'Ajouter une clé' }).click()
  await page.getByLabel('Nom de la clé').fill('iPhone d’Arthur')
  await page.getByLabel('Nom de la clé').press('Enter')
  await expect(lastEntry).toContainText('Clé d’accès ajoutée : iPhone d’ArthurRéussi')
  await expect(panels.passkeys.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  const [own] = await database!.select().from(sessions)
  await database!.insert(sessions).values({ id: 'other', passkeyId: own!.passkeyId, browser: 'Safari sur iPhone', ipHash: 'made-up', expiresAt: new Date(Date.now() + HOUR) })
  await database!.update(sessions).set({ freshAt: new Date(Date.now() - HOUR) })
  await page.reload()
  await page.getByRole('button', { name: 'Révoquer la session Safari sur iPhone' }).click()
  await page.getByRole('button', { name: 'Révoquer la session', exact: true }).click()
  const check = page.getByRole('dialog', { name: 'C’est bien toi ?' })
  await check.getByRole('button', { name: 'Confirmer avec ma clé d’accès' }).click()
  await expect(lastEntry).toContainText('Session révoquée : Safari sur iPhoneRéussi')
  await expect(panels.sessions.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Retirer la clé iPhone d’Arthur' }).click()
  await page.getByRole('button', { name: 'Retirer la clé', exact: true }).click()
  await expect(lastEntry).toContainText('Clé d’accès retirée : iPhone d’ArthurRéussi')
  await expect(panels.passkeys.getByRole('listitem')).toHaveCount(1)

  await page.getByRole('button', { name: 'Se déconnecter partout' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Se déconnecter partout' }).click()
  await expect(page.getByRole('button', { name: SIGN_IN })).toBeVisible()
  expect((await page.request.get('/api/admin/auth/session')).status()).toBe(401)
})

test('a cancelled check of the passkey changes nothing', async ({ page }) => {
  await database!.update(sessions).set({ freshAt: new Date(Date.now() - HOUR) })
  await page.getByRole('button', { name: 'Se déconnecter partout' }).click()
  const confirmation = page.getByRole('dialog', { name: 'Se déconnecter partout ?' })
  await confirmation.getByRole('button', { name: 'Se déconnecter partout' }).click()
  await expect(page.getByRole('dialog', { name: 'C’est bien toi ?' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'C’est bien toi ?' })).toBeHidden()
  await expect(confirmation).toBeVisible()
  await expect(confirmation.getByRole('alert')).toHaveCount(0)
  expect((await page.request.get('/api/admin/auth/session')).status()).toBe(200)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violation in the ${colorScheme} theme, on a computer and on a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await database!.insert(auditLog).values({ action: 'session.opened', result: 'refused' })
    await page.reload()
    await expect(page.getByText('Refusée')).toBeVisible()
    /**
     * Lists what axe finds on the page.
     * @returns The rules broken, with their elements.
     */
    const violations = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze())
      .violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)
    expect(await violations()).toEqual([])
    await page.getByRole('button', { name: 'Ajouter une clé' }).click()
    await expect(page.getByLabel('Nom de la clé')).toBeVisible()
    expect(await violations()).toEqual([])
    await page.getByRole('button', { name: 'Annuler' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.getByRole('list', { name: 'Journal' })).toBeVisible()
    expect(await violations()).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  })
}
