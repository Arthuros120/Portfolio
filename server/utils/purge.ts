import { sql } from 'drizzle-orm'
import { deleteOldApplications } from '../repositories/applications'
import { deleteOldEntries, insertAuditEntry } from '../repositories/audit'
import { deleteOldChallenges } from '../repositories/challenges'
import { deleteContacts } from '../repositories/contacts'
import { contactsEndingBefore, databaseTime } from '../repositories/retention'
import { deleteOldSessions } from '../repositories/sessions'
import { CHALLENGE_LENGTH } from './challenge'
import { useDatabase } from './database'

/** How many rows of each kind a purge deleted. */
export interface PurgeReport { applications: number, contacts: number, auditEntries: number, challenges: number, sessions: number }

/**
 * Says in the audit log what a purge deleted, without naming anyone. In French, as the browsers and the other targets
 * of the log: it is read on the security screen.
 * @param applications How many applications.
 * @param contacts How many contacts.
 * @returns For example “2 contacts, 1 candidature”; undefined when nothing personal was deleted.
 */
function purgeTarget(applications: number, contacts: number): string | undefined {
  const parts = [[contacts, 'contact'], [applications, 'candidature']] as const
  return parts.filter(([count]) => count > 0).map(([count, word]) => `${count} ${word}${count > 1 ? 's' : ''}`).join(', ') || undefined
}

/**
 * Deletes what is no longer kept (Spec 21, “Retention”): contacts three years after the last exchange, applications three
 * years after their last change, entries of the audit log after twelve months, challenges and sessions once expired.
 * The result goes to the audit log, with the deletion or not at all.
 * @param asked The moment; the clock of the database when it is behind, since a deletion cannot be taken back.
 * @returns What was deleted.
 */
export async function purge(asked: Date): Promise<PurgeReport> {
  const now = new Date(Math.min(asked.getTime(), (await databaseTime()).getTime()))
  const deleted = await useDatabase().transaction(async (transaction) => {
    // The applications first: those that go need not lose the names of their people before.
    const applications = await deleteOldApplications(transaction, now)
    const contacts = await deleteContacts(transaction, contactsEndingBefore(sql`${now.toISOString()}::timestamptz`))
    const auditEntries = await deleteOldEntries(transaction, now)
    await insertAuditEntry({ action: 'data.purged', target: purgeTarget(applications, contacts), result: 'ok' }, transaction)
    return { applications, contacts, auditEntries }
  })
  const challenges = await deleteOldChallenges(new Date(now.getTime() - CHALLENGE_LENGTH))
  return { ...deleted, challenges, sessions: await deleteOldSessions(now) }
}
