import { eq } from 'drizzle-orm'
import { suppressions } from '../database/schema'
import { useDatabase } from '../utils/database'
import type { Transaction } from './applicationPeople'

/**
 * Looks for an objection.
 * @param emailHash The keyed hash of an address.
 * @returns Whether it is there.
 */
export async function hasSuppression(emailHash: string): Promise<boolean> {
  return await useDatabase().$count(suppressions, eq(suppressions.emailHash, emailHash)) > 0
}

/**
 * Adds an objection; a second one changes nothing.
 * @param emailHash The keyed hash of an address.
 * @param database The transaction it belongs to, if any.
 */
export async function insertSuppression(emailHash: string, database: Transaction | ReturnType<typeof useDatabase> = useDatabase()): Promise<void> {
  await database.insert(suppressions).values({ emailHash }).onConflictDoNothing()
}
