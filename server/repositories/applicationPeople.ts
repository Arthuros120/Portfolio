import { and, eq, inArray, sql } from 'drizzle-orm'
import { applicationContacts, applications, contacts } from '../database/schema'
import { useDatabase } from '../utils/database'
import { readdressDraft } from './letters'

/** A transaction of the database. */
export type Transaction = Parameters<Parameters<ReturnType<typeof useDatabase>['transaction']>[0]>[0]

/**
 * Puts a person on an application, or changes who is the main one. The first person is the main one.
 * @param applicationId The application.
 * @param contactId The person.
 * @param isMain Whether to make them the main one.
 * @returns False when one of the two does not exist.
 */
export async function setPerson(applicationId: string, contactId: string, isMain = false): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    // The person first, as when a contact is deleted.
    const [person] = await transaction.select({ id: contacts.id }).from(contacts).where(eq(contacts.id, contactId)).for('key share')
    // Locked, so that two people added at once do not both become the main one.
    const [application] = await transaction.select({ id: applications.id }).from(applications).where(eq(applications.id, applicationId)).for('update')
    if (!application || !person) return false
    const mains = and(eq(applicationContacts.applicationId, applicationId), eq(applicationContacts.isMain, true))
    if (isMain) await transaction.update(applicationContacts).set({ isMain: false }).where(mains)
    const becomesMain = isMain || !await transaction.$count(applicationContacts, mains)
    await transaction.insert(applicationContacts).values({ applicationId, contactId, isMain: becomesMain })
      .onConflictDoUpdate({ target: [applicationContacts.applicationId, applicationContacts.contactId], set: { isMain: sql`${applicationContacts.isMain} or excluded.is_main` } })
    if (becomesMain) await readdressDraft(transaction, applicationId)
    return true
  })
}

/**
 * Takes a person off an application; the contact stays in the book.
 * @param applicationId The application.
 * @param contactId The person.
 * @returns False when they were not on it.
 */
export async function removePerson(applicationId: string, contactId: string): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    const [removed] = await transaction.delete(applicationContacts)
      .where(and(eq(applicationContacts.applicationId, applicationId), eq(applicationContacts.contactId, contactId)))
      .returning({ isMain: applicationContacts.isMain })
    if (removed?.isMain) await readdressDraft(transaction, applicationId)
    return !!removed
  })
}

/**
 * Notes an exchange with a person of an application, whose retention starts again (Spec 21).
 * @param transaction The transaction of what is noted.
 * @param applicationId The application.
 * @param date When it was; never later than now, for an interview to come.
 * @param contactId The person; the main one when nobody is named.
 */
export async function touchPerson(transaction: Transaction, applicationId: string, date: Date, contactId?: string): Promise<void> {
  const moment = date > new Date() ? new Date() : date
  const main = transaction.select({ id: applicationContacts.contactId }).from(applicationContacts).where(and(eq(applicationContacts.applicationId, applicationId), eq(applicationContacts.isMain, true)))
  await transaction.update(contacts).set({ lastContactAt: sql`greatest(${contacts.lastContactAt}, ${moment.toISOString()}::timestamptz)` })
    .where(contactId ? eq(contacts.id, contactId) : inArray(contacts.id, main))
}
