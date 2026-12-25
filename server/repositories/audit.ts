import { auditLog } from '../database/schema'
import { useDatabase } from '../utils/database'

/**
 * Adds an entry to the audit log. The database refuses to change it or to delete it before twelve months.
 * @param entry The entry.
 */
export async function insertAuditEntry(entry: typeof auditLog.$inferInsert): Promise<void> {
  await useDatabase().insert(auditLog).values(entry)
}
