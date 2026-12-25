import { and, eq, gt, sql } from 'drizzle-orm'
import { passkeys, setupTokens } from '../database/schema'
import { useDatabase } from '../utils/database'

/** A passkey, as the database holds it. */
export type Passkey = typeof passkeys.$inferSelect

/**
 * Finds a passkey by the id its device gives.
 * @param credentialId The credential's id.
 * @returns The passkey, or undefined.
 */
export async function passkeyByCredential(credentialId: string): Promise<Passkey | undefined> {
  return (await useDatabase().select().from(passkeys).where(eq(passkeys.credentialId, credentialId)))[0]
}

/**
 * Lists the passkeys for the security screen, oldest first: neither their keys nor their credential ids.
 * @returns Their names and dates.
 */
export async function listPasskeys(): Promise<Pick<Passkey, 'id' | 'label' | 'createdAt' | 'lastUsedAt'>[]> {
  return useDatabase().select({ id: passkeys.id, label: passkeys.label, createdAt: passkeys.createdAt, lastUsedAt: passkeys.lastUsedAt })
    .from(passkeys).orderBy(passkeys.createdAt)
}

/**
 * Lists the credentials already saved, so that a device does not register twice.
 * @returns Their ids, as SimpleWebAuthn reads them.
 */
export async function savedCredentials(): Promise<{ id: string }[]> {
  return useDatabase().select({ id: passkeys.credentialId }).from(passkeys)
}

/**
 * Saves a passkey. In one transaction with the setup token: it is used up if and only if the passkey is saved, and by
 * one request only.
 * @param passkey The passkey.
 * @param setupHash The hash of the setup token that allowed it, if any.
 * @returns False when that token was already used: nothing is saved then.
 */
export async function insertPasskey(passkey: typeof passkeys.$inferInsert, setupHash?: string): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    if (setupHash) {
      const kept = await transaction.insert(setupTokens).values({ hash: setupHash }).onConflictDoNothing().returning()
      if (kept.length === 0) return false
    }
    await transaction.insert(passkeys).values(passkey)
    return true
  })
}

/**
 * Notes the use of a passkey, unless its counter went backwards; a synced passkey always counts zero. One command, so
 * that two answers at the same moment cannot both pass.
 * @param id The passkey's id.
 * @param counter The counter of its answer.
 * @returns False when the counter went backwards: nothing is noted then.
 */
export async function notePasskeyUse(id: string, counter: number): Promise<boolean> {
  const moves = counter === 0 ? eq(passkeys.counter, 0) : gt(sql`${counter}::bigint`, passkeys.counter)
  const updated = await useDatabase().update(passkeys).set({ counter, lastUsedAt: new Date() })
    .where(and(eq(passkeys.id, id), moves)).returning({ id: passkeys.id })
  return updated.length > 0
}

/**
 * Deletes a passkey, and with it the sessions it opened, unless it is the last one. Every passkey is locked first: two
 * removals at the same moment could otherwise each see the other passkey and leave none.
 * @param id The passkey's id.
 * @returns The deleted passkey's label, or why nothing was deleted.
 */
export async function deletePasskey(id: string): Promise<{ label: string } | 'unknown' | 'last'> {
  return useDatabase().transaction(async (transaction) => {
    const saved = await transaction.select({ id: passkeys.id, label: passkeys.label }).from(passkeys).orderBy(passkeys.id).for('update')
    const passkey = saved.find(entry => entry.id === id)
    if (!passkey) return 'unknown'
    if (saved.length === 1) return 'last'
    await transaction.delete(passkeys).where(eq(passkeys.id, id))
    return { label: passkey.label }
  })
}

/**
 * Whether a setup token already registered a passkey.
 * @param hash The token's hash.
 * @returns True once it is used.
 */
export async function isSetupTokenUsed(hash: string): Promise<boolean> {
  return (await useDatabase().select().from(setupTokens).where(eq(setupTokens.hash, hash))).length > 0
}
