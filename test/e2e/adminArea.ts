import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { applyMigrations } from '../../server/database/migrate'
import { openDatabase } from '../../server/database/client'
import type { Database } from '../../server/database/client'
import { onServer, SERVER_URL } from '../server/testDatabase'

/** The database of the browser tests, apart from the one Arthur works with. */
const DATABASE_NAME = 'portfolio_e2e'

const address = new URL(SERVER_URL)
address.pathname = `/${DATABASE_NAME}`

/** The button of the sign-in screen. */
export const SIGN_IN = 'Se connecter avec ma clé d’accès'

/** What the server under test is given to switch the private area on. Nothing here is a secret. */
export const ADMIN_ENVIRONMENT = {
  NUXT_DATABASE_URL: address.href,
  NUXT_APP_SECRET: 'a-secret-of-the-browser-tests-long-enough',
  NUXT_IP_HASH_KEY: 'a-key-of-the-browser-tests',
  NUXT_SUPPRESSION_KEY: 'another-key-of-the-browser-tests',
  NUXT_ADMIN_SETUP_TOKEN: 'setup-token-of-the-browser-tests-long-enough-0000',
  NUXT_ADMIN_ORIGIN: 'http://localhost:4173',
  // The e-mails are caught in a folder: nothing leaves.
  NUXT_MAIL_FROM: 'bonjour@site.example',
  NUXT_MAIL_FOLDER: '.mails/e2e',
  // Shows the button of the first draft; its requests are answered by the tests, and would be refused.
  NUXT_ANTHROPIC_API_KEY: 'a-key-of-the-browser-tests',
}

/**
 * Empties the database of the private area and creates its tables.
 * @returns Its client, or null when no PostgreSQL runs on this machine: the caller then skips its tests. In CI there is
 * always one, and its absence is an error.
 */
export async function prepareAdminDatabase(): Promise<Database | null> {
  try {
    await onServer('select 1')
  }
  catch (error) {
    if (process.env.CI) throw error
    return null
  }
  await onServer(`drop database if exists ${DATABASE_NAME} with (force)`)
  await onServer(`create database ${DATABASE_NAME}`)
  await applyMigrations(address.href)
  return openDatabase(address.href)
}

/** The last number of the address the next page gets, in a range reserved for documentation. */
let addresses = 1

/**
 * Gives the page a device that verifies its user, as Touch ID does, and an address nobody else has.
 * @param page The page.
 * @returns What removes it.
 */
export async function plugAuthenticator(page: Page): Promise<() => Promise<void>> {
  // An address of its own: the site counts the sign-ins of each address, and every test signs in.
  await page.setExtraHTTPHeaders({ 'x-real-ip': `198.51.100.${addresses++}` })
  const session = await page.context().newCDPSession(page)
  await session.send('WebAuthn.enable')
  const { authenticatorId } = await session.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  })
  return async () => {
    await session.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId })
  }
}

/**
 * Registers the page's passkey on the setup screen, then signs in at an address of the area.
 * @param page The page.
 * @param path The address.
 */
export async function enter(page: Page, path: string) {
  await page.goto('/admin/setup')
  await page.getByLabel('Jeton d’installation').fill(ADMIN_ENVIRONMENT.NUXT_ADMIN_SETUP_TOKEN)
  await page.getByRole('button', { name: 'Créer ma clé d’accès' }).click()
  await expect(page.getByRole('heading', { name: 'Clé d’accès créée' })).toBeVisible()
  await page.goto(path)
  await page.getByRole('button', { name: SIGN_IN }).click()
}
