import { and, desc, eq, inArray, isNotNull, ne, or, sql } from 'drizzle-orm'
import { auditLog, suppressions } from '../database/schema'
import type { AuditResult } from '../../shared/admin/vocabulary'
import { useDatabase } from '../utils/database'
import type { Transaction } from './applicationPeople'

/**
 * Adds an entry to the audit log. The database refuses to change it or to delete it before twelve months.
 * @param entry The entry.
 * @param database The transaction it belongs to, if any.
 */
export async function insertAuditEntry(entry: typeof auditLog.$inferInsert, database: Transaction | ReturnType<typeof useDatabase> = useDatabase()): Promise<void> {
  await database.insert(auditLog).values(entry)
}

/**
 * Lists the last entries of the audit log with one result, the newest first, without the fingerprint of the address. The
 * daily purges that found nothing are left out: twenty of them would push everything else out of the screen.
 * @param result The result.
 * @param limit How many.
 * @returns The entries.
 */
export async function lastAuditEntries(result: AuditResult, limit: number): Promise<Omit<typeof auditLog.$inferSelect, 'ipHash'>[]> {
  return useDatabase().select({ id: auditLog.id, createdAt: auditLog.createdAt, action: auditLog.action, target: auditLog.target, result: auditLog.result, browser: auditLog.browser })
    .from(auditLog).where(and(eq(auditLog.result, result), or(ne(auditLog.action, 'data.purged'), isNotNull(auditLog.target)))).orderBy(desc(auditLog.id)).limit(limit)
}

/**
 * Tells whether a browser already signed in, or saved a passkey or the password, in the twelve months the log is kept.
 * @param browser Its label.
 * @returns True when it did.
 */
export async function isKnownBrowser(browser: string): Promise<boolean> {
  return await useDatabase().$count(auditLog, and(eq(auditLog.browser, browser), eq(auditLog.result, 'ok'), inArray(auditLog.action, ['session.opened', 'passkey.added', 'password.opened', 'password.saved']))) > 0
}

/**
 * Deletes the entries older than twelve months, the only ones the database lets go (trigger `audit_log_append_only`).
 * @param transaction The transaction it belongs to.
 * @param now The moment, never ahead of the database: its trigger would refuse the whole.
 * @returns How many were.
 */
export async function deleteOldEntries(transaction: Transaction, now: Date): Promise<number> {
  const { rowCount } = await transaction.delete(auditLog).where(sql`${auditLog.createdAt} < ${now.toISOString()}::timestamptz - interval '12 months'`)
  return rowCount ?? 0
}

/**
 * Counts the addresses never to write to again.
 * @returns Their number: the addresses themselves are not kept.
 */
export async function countObjections(): Promise<number> {
  return useDatabase().$count(suppressions)
}
