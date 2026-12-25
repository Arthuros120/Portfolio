import { desc, eq } from 'drizzle-orm'
import { auditLog, suppressions } from '../database/schema'
import type { AuditResult } from '../../shared/admin/vocabulary'
import { useDatabase } from '../utils/database'

/**
 * Adds an entry to the audit log. The database refuses to change it or to delete it before twelve months.
 * @param entry The entry.
 */
export async function insertAuditEntry(entry: typeof auditLog.$inferInsert): Promise<void> {
  await useDatabase().insert(auditLog).values(entry)
}

/**
 * Lists the last entries of the audit log with one result, the newest first, without the fingerprint of the address.
 * @param result The result.
 * @param limit How many.
 * @returns The entries.
 */
export async function lastAuditEntries(result: AuditResult, limit: number): Promise<Omit<typeof auditLog.$inferSelect, 'ipHash'>[]> {
  return useDatabase().select({ id: auditLog.id, createdAt: auditLog.createdAt, action: auditLog.action, target: auditLog.target, result: auditLog.result, browser: auditLog.browser })
    .from(auditLog).where(eq(auditLog.result, result)).orderBy(desc(auditLog.id)).limit(limit)
}

/**
 * Counts the addresses never to write to again.
 * @returns Their number: the addresses themselves are not kept.
 */
export async function countObjections(): Promise<number> {
  return useDatabase().$count(suppressions)
}
