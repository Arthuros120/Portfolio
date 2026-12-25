import type { Page } from '@playwright/test'
import { applyMigrations } from '../../server/database/migrate'
import { openDatabase } from '../../server/database/client'
import type { Database } from '../../server/database/client'
import { onServer, SERVER_URL } from '../server/testDatabase'

/** The database of the browser tests, apart from the one Arthur works with. */
const DATABASE_NAME = 'portfolio_e2e'

const address = new URL(SERVER_URL)
address.pathname = `/${DATABASE_NAME}`

/** What the server under test is given to switch the private area on. Nothing here is a secret. */
export const ADMIN_ENVIRONMENT = {
  NUXT_DATABASE_URL: address.href,
  NUXT_APP_SECRET: 'a-secret-of-the-browser-tests-long-enough',
  NUXT_IP_HASH_KEY: 'a-key-of-the-browser-tests',
  NUXT_ADMIN_SETUP_TOKEN: 'setup-token-of-the-browser-tests-long-enough-0000',
  NUXT_ADMIN_ORIGIN: 'http://localhost:4173',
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

/**
 * Gives the page a device that verifies its user, as Touch ID does.
 * @param page The page.
 * @returns What removes it.
 */
export async function plugAuthenticator(page: Page): Promise<() => Promise<void>> {
  const session = await page.context().newCDPSession(page)
  await session.send('WebAuthn.enable')
  const { authenticatorId } = await session.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  })
  return async () => {
    await session.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId })
  }
}
