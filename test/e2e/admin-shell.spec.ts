import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { sessions } from '../../server/database/schema'
import type { Database } from '../../server/database/client'
import { ADMIN_ENVIRONMENT, enter, plugAuthenticator, prepareAdminDatabase, SIGN_IN } from './adminArea'

// The frame of the private area and its sign-in screens (Spec 21, #237), with real passkeys. The shared pieces are on
// the fixture page /admin/e2e, whose data the tests give.

const CONTACTS = [{ id: '1', name: 'Camille Martin', company: 'Entreprise A', status: 'Envoyée' }, { id: '2', name: 'Sacha Bernard', company: 'Entreprise B', status: 'Close' }]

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
 * Answers the fixture's own routes, with the session checked by the real server.
 * @param page The page.
 * @param answers What each route waits for before it answers, by its last word.
 */
async function answerFixture(page: Page, answers: Record<string, () => Promise<unknown>> = {}) {
  await page.route('**/api/admin/e2e/*', async (route) => {
    const name = route.request().url().split('/').pop()!
    await answers[name]?.()
    const session = await page.request.get('/api/admin/auth/session')
    if (!session.ok()) return route.fulfill({ status: session.status(), json: {} })
    return route.fulfill({ json: name === 'contacts' ? CONTACTS : route.request().postDataJSON() })
  })
}

test('setup, sign-in, menu and sign-out on the screens', async ({ page }) => {
  await page.goto('/admin/setup')
  const token = page.getByLabel('Jeton d’installation')
  await token.fill('not-the-token')
  await token.press('Enter')
  await expect(page.getByRole('alert')).toHaveText('Installation impossible. Vérifie le jeton, puis réessaie.')
  await expect(token).toHaveValue('')
  await token.fill(ADMIN_ENVIRONMENT.NUXT_ADMIN_SETUP_TOKEN)
  await token.press('Enter')
  await page.getByRole('link', { name: 'Aller à la connexion' }).click()

  await page.getByRole('button', { name: SIGN_IN }).click()
  await expect(page).toHaveURL('/admin')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bonjour Arthur')
  await expect(page).toHaveTitle('Tableau de bord · Espace privé')
  const menu = page.getByRole('navigation', { name: 'Espace privé' })
  await expect(menu.getByRole('link')).toHaveText(['Tableau de bord', 'Candidatures', 'Carnet de contacts', 'Lettres', 'CV 8', 'Ressources', 'Sécurité'])
  await expect(menu.getByRole('group').locator('p')).toHaveText(['Suivi', 'Documents', 'Réglages'])
  await menu.getByRole('link', { name: 'Lettres' }).click()
  await expect(menu.getByRole('link', { name: 'Lettres' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByText(/Expire dans (?:2 h 00|1 h 59) sans activité/)).toBeVisible()
  // Neither the public site's header nor its footer.
  await expect(page.getByRole('contentinfo')).toHaveCount(0)

  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page).toHaveURL('/admin/connexion')
  await expect(page.getByRole('button', { name: SIGN_IN })).toBeVisible()
})

test('a refused passkey says one sentence', async ({ page }) => {
  await page.goto('/admin/candidatures')
  await page.getByRole('button', { name: SIGN_IN }).click()
  await expect(page.getByRole('alert')).toHaveText('Connexion impossible. Réessaie avec ta clé d’accès.')
  await expect(page).toHaveURL('/admin/candidatures')
})

test('a session revoked in the middle of a form keeps the text, then saves it', async ({ page }) => {
  await answerFixture(page)
  await enter(page, '/admin/e2e')
  const notes = page.getByLabel('Notes')
  await notes.fill('Rappeler Camille après les fêtes')
  await database!.update(sessions).set({ revokedAt: new Date() })
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  const dialog = page.getByRole('dialog', { name: 'Ta session est terminée' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Me reconnecter avec ma clé d’accès' }).click()
  await expect(dialog).toBeHidden()
  await expect(notes).toHaveValue('Rappeler Camille après les fêtes')
  await expect(page.locator('output')).toHaveText('Rappeler Camille après les fêtes')
})

test('a deletion refused by an ended session does not leave by itself after the sign-in', async ({ page }) => {
  await answerFixture(page)
  await enter(page, '/admin/e2e')
  await expect(page.getByRole('table')).toBeVisible()
  let deletions = 0
  page.on('request', request => deletions += Number(request.method() === 'DELETE'))
  await database!.update(sessions).set({ revokedAt: new Date() })
  await page.getByRole('button', { name: 'Nouveau contact' }).click()
  const confirmation = page.getByRole('dialog', { name: 'Supprimer ce contact ?' })
  await confirmation.getByRole('button', { name: 'Supprimer' }).click()
  await page.getByRole('button', { name: 'Me reconnecter avec ma clé d’accès' }).click()
  await expect(page.getByRole('dialog', { name: 'Ta session est terminée' })).toBeHidden()
  await expect(confirmation).toBeVisible()
  expect(deletions).toBe(1)
  await confirmation.getByRole('button', { name: 'Supprimer' }).click()
  await expect(confirmation).toBeHidden()
  expect(deletions).toBe(2)
})

test('a deletion whose session ends while the passkey is asked does not leave by itself either', async ({ page }) => {
  await answerFixture(page)
  await enter(page, '/admin/e2e')
  await expect(page.getByRole('table')).toBeVisible()
  let deletions = 0
  await page.route('**/api/admin/e2e/contacts', (route) => {
    deletions += 1
    return route.fulfill({ status: 403, json: { data: { reason: 'fresh-sign-in' } } })
  })
  await page.getByRole('button', { name: 'Nouveau contact' }).click()
  const confirmation = page.getByRole('dialog', { name: 'Supprimer ce contact ?' })
  await confirmation.getByRole('button', { name: 'Supprimer' }).click()
  await expect(page.getByRole('dialog', { name: 'C’est bien toi ?' })).toBeVisible()
  await database!.update(sessions).set({ revokedAt: new Date() })
  await page.getByRole('button', { name: 'Confirmer avec ma clé d’accès' }).click()
  await page.getByRole('button', { name: 'Me reconnecter avec ma clé d’accès' }).click()
  await expect(page.getByRole('dialog', { name: 'Ta session est terminée' })).toBeHidden()
  await expect(confirmation.getByRole('button', { name: 'Supprimer' })).toBeEnabled()
  expect(deletions).toBe(1)
})

test('the skeleton holds the place while the database wakes up', async ({ page }) => {
  /**
   *
   */
  const database = Promise.withResolvers<undefined>()
  await answerFixture(page, { contacts: () => database.promise })
  await enter(page, '/admin/e2e')
  await expect(page.getByText('La base de données se réveille, quelques secondes…')).toBeVisible()
  const card = page.locator('.page__content')
  const before = await card.locator('> :nth-child(1)').boundingBox()
  const title = await page.getByRole('heading', { level: 1 }).boundingBox()
  await page.evaluate(() => {
    const shifts: number[] = []
    Object.assign(window, { shifts })
    new PerformanceObserver(list => shifts.push(...list.getEntries().map(entry => (entry as unknown as { value: number }).value))).observe({ type: 'layout-shift' })
  })
  database.resolve(undefined)
  await expect(page.getByRole('table', { name: 'Contacts' })).toBeVisible()
  expect(await card.locator('> :nth-child(1)').boundingBox()).toMatchObject({ x: before!.x, y: before!.y, height: before!.height })
  expect(await page.getByRole('heading', { level: 1 }).boundingBox()).toEqual(title)
  expect(await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts)).toEqual([])
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no axe violation in the ${colorScheme} theme, on a computer and on a phone`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await answerFixture(page)
    /**
     * Lists what axe finds on the page.
     * @returns The rules broken, with their elements.
     */
    const violations = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze())
      .violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`)
    await page.goto('/admin/setup')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await violations()).toEqual([])
    await enter(page, '/admin/e2e')
    await expect(page.getByRole('table')).toBeVisible()
    expect(await violations()).toEqual([])
    await page.getByRole('button', { name: 'Nouveau contact' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(await violations()).toEqual([])
    await page.getByRole('button', { name: 'Annuler' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.getByRole('list', { name: 'Contacts' })).toBeVisible()
    expect(await violations()).toEqual([])
    // On a phone the bar at the bottom names four screens; “Plus” opens the others, and stands for them.
    const tabs = page.getByRole('navigation', { name: 'Navigation' })
    await expect(tabs.getByRole('link')).toHaveText(['Accueil', 'Candidatures', 'Contacts', 'Lettres'])
    const more = tabs.getByRole('button', { name: 'Plus' })
    await more.click()
    await expect(more).toHaveAttribute('aria-expanded', 'true')
    const menu = page.getByRole('navigation', { name: 'Espace privé' })
    await expect(menu.getByRole('link')).toHaveText(['CV 8', 'Ressources', 'Sécurité'])
    await expect(menu.getByRole('group')).toHaveCount(2)
    expect(await violations()).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await tabs.getByRole('link', { name: 'Lettres' }).click()
    await expect(tabs.getByRole('link', { name: 'Lettres' })).toHaveAttribute('aria-current', 'page')
    await page.setViewportSize({ width: 320, height: 640 })
    expect(await violations()).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tabs-${colorScheme}.png` })
    await more.click()
    await expect(more).toHaveClass(/tabs__tab--current/)
    await expect(tabs.getByRole('link', { name: 'Lettres' })).not.toHaveClass(/tabs__tab--current/)
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/more-${colorScheme}.png` })
  })
}
