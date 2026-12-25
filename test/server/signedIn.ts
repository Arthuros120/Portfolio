import { afterAll, beforeAll } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { passkeys } from '../../server/database/schema'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

/** What a test file of the private area works with, filled before its first test. */
export const area = {} as { test: TestDatabase }

/** Gives the test file a database with its tables, and closes everything at its end. */
export function useAreaDatabase(): void {
  beforeAll(async () => {
    area.test = await createTestDatabase()
    await applyMigrations(area.test.url)
    runtimeConfig.databaseUrl = area.test.url
  })
  afterAll(async () => {
    const { useDatabase } = await import('../../server/utils/database')
    await useDatabase().$client.end()
    await area.test.remove()
  })
}

/**
 * Opens a session, as the sign-in does once the passkey is checked.
 * @returns The browser that holds it.
 */
export async function openBrowser(): Promise<Browser> {
  const { createSession } = await import('../../server/utils/session')
  const [passkey] = await area.test.database.insert(passkeys)
    .values({ credentialId: crypto.randomUUID(), publicKey: 'made-up', backedUp: true, deviceType: 'multiDevice', label: 'Mac' }).returning()
  const browser = new Browser()
  await browser.call(event => createSession(event, passkey!.id))
  return browser
}
