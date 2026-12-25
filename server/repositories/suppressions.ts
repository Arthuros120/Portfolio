import { eq } from 'drizzle-orm'
import { suppressions } from '../database/schema'
import { useDatabase } from '../utils/database'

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
 */
export async function insertSuppression(emailHash: string): Promise<void> {
  await useDatabase().insert(suppressions).values({ emailHash }).onConflictDoNothing()
}
