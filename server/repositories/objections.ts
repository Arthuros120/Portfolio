import { eq } from 'drizzle-orm'
import { contacts } from '../database/schema'
import { useDatabase } from '../utils/database'
import { deleteContacts } from './contacts'
import { insertSuppression } from './suppressions'

/**
 * Keeps the hash that finds a contact back from the objection link of an e-mail.
 * @param contactId The contact's id.
 * @param tokenHash The hash of the token.
 * @returns False when there is no such contact, or not any more.
 */
export async function setObjectionTokenHash(contactId: string, tokenHash: string): Promise<boolean> {
  return (await useDatabase().update(contacts).set({ objectionTokenHash: tokenHash }).where(eq(contacts.id, contactId)).returning({ id: contacts.id })).length > 0
}

/**
 * Deletes the contact a token belongs to and remembers never to write to that address again: both, or neither.
 * @param tokenHash The hash of the token.
 * @param hashEmail Writes an address as the list of objections keeps it.
 * @returns False when the token belongs to nobody, or not any more.
 */
export async function recordObjection(tokenHash: string, hashEmail: (email: string) => string): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    const [person] = await transaction.select({ email: contacts.email }).from(contacts).where(eq(contacts.objectionTokenHash, tokenHash)).for('update')
    if (!person) return false
    await insertSuppression(hashEmail(person.email), transaction)
    await deleteContacts(transaction, eq(contacts.objectionTokenHash, tokenHash))
    return true
  })
}
