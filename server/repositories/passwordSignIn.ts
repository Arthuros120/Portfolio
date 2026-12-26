import { and, eq, gt, inArray, isNull, lt, ne, sql } from 'drizzle-orm'
import { auditLog, passkeys, passwordSignIns, sessions, setupTokens } from '../database/schema'
import type { AuditAction } from '../../shared/admin/vocabulary'
import { useDatabase } from '../utils/database'

/** The password and code sign-in, as the database holds it. */
export type PasswordSignIn = typeof passwordSignIns.$inferSelect

/** How many wrong codes in a row, after the right password, close this way until it is set up again. */
export const WRONG_CODES_LIMIT = 10

/**
 * Reads the password and code sign-in.
 * @returns The only row, or undefined while it is not set up.
 */
export async function savedPasswordSignIn(): Promise<PasswordSignIn | undefined> {
  return (await useDatabase().select().from(passwordSignIns))[0]
}

/**
 * Saves a password and its key of codes in place of the former ones, and ends the sessions the former ones opened. In one
 * transaction with the setup token, like a passkey: a token gives one way to sign in.
 * @param sealed The password's hash and the key, encrypted.
 * @param origin What allowed it.
 * @param origin.setupHash The hash of the setup token, if any.
 * @param origin.sessionId The session that asks, which goes on.
 * @returns False when that token was already used: nothing is saved then.
 */
export async function replacePasswordSignIn(sealed: string, { setupHash, sessionId }: { setupHash?: string, sessionId?: string }): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    if (setupHash) {
      const kept = await transaction.insert(setupTokens).values({ hash: setupHash }).onConflictDoNothing().returning()
      if (kept.length === 0) return false
    }
    await transaction.delete(passwordSignIns)
    await transaction.insert(passwordSignIns).values({ sealed })
    await transaction.delete(sessions).where(and(isNull(sessions.passkeyId), sessionId ? ne(sessions.id, sessionId) : undefined))
    return true
  })
}

/**
 * Takes one of the tries of a code, before the code is looked at: two requests at the same moment cannot share it. The
 * command is sent even for a wrong password, so that the time taken does not say that it was right.
 * @param id The row's id.
 * @param isCounted Whether the password was right: a stranger without it must not be able to close this way.
 * @returns False when the password was wrong, or when no try is left.
 */
export async function takeCodeTry(id: string, isCounted: boolean): Promise<boolean> {
  const updated = await useDatabase().update(passwordSignIns).set({ wrongCodes: sql`${passwordSignIns.wrongCodes} + 1` })
    .where(and(eq(passwordSignIns.id, id), lt(passwordSignIns.wrongCodes, WRONG_CODES_LIMIT), sql`${isCounted}::boolean`)).returning({ id: passwordSignIns.id })
  return updated.length > 0
}

/**
 * Notes a good code and gives the tries back, unless that code, or a later one, already served.
 * @param id The row's id.
 * @param step The period of the code.
 * @returns False for a code that already served.
 */
export async function noteCodeUse(id: string, step: number): Promise<boolean> {
  const updated = await useDatabase().update(passwordSignIns).set({ wrongCodes: 0, lastStep: step, lastUsedAt: new Date() })
    .where(and(eq(passwordSignIns.id, id), lt(passwordSignIns.lastStep, step))).returning({ id: passwordSignIns.id })
  return updated.length > 0
}

/**
 * Removes the password and code, and ends the sessions they opened, unless there is no passkey: nothing would be left to
 * sign in with. The passkeys are locked, so that the last one cannot go at the same moment.
 * @returns Whether it was removed, or why not.
 */
export async function deletePasswordSignIn(): Promise<'removed' | 'unknown' | 'last'> {
  return useDatabase().transaction(async (transaction) => {
    const kept = await transaction.select({ id: passkeys.id }).from(passkeys).orderBy(passkeys.id).for('update')
    if (kept.length === 0) return 'last'
    const deleted = await transaction.delete(passwordSignIns).returning({ id: passwordSignIns.id })
    if (deleted.length === 0) return 'unknown'
    await transaction.delete(sessions).where(isNull(sessions.passkeyId))
    return 'removed'
  })
}

/**
 * Counts the refusals of some actions in the audit log.
 * @param actions The actions.
 * @param since The moment they are counted from.
 * @returns Their number, whoever caused them.
 */
export async function countRefusals(actions: AuditAction[], since: Date): Promise<number> {
  return useDatabase().$count(auditLog, and(gt(auditLog.createdAt, since), inArray(auditLog.action, actions), eq(auditLog.result, 'refused')))
}
