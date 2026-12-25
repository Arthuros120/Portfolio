import { and, asc, count, desc, eq, ilike, inArray, isNotNull, max, or, sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'
import { z } from 'zod'
import type { ContactStatus } from '../../shared/admin/contactRows'
import type { ContactFilter, ContactInput, ContactPatch } from '../../shared/admin/contacts'
import { NO_NULL } from '../../shared/admin/fields'
import { retentionEnd } from '../../shared/admin/retention'
import { APPLICATION_STATUSES } from '../../shared/admin/vocabulary'
import { applicationContacts, applicationEvents, applications, contacts, letters, mails } from '../database/schema'
import { useDatabase } from '../utils/database'
import { readCursor, writeCursor } from '../utils/listCursor'
import { searchPattern } from '../utils/searchPattern'
import type { Transaction } from './applicationPeople'

/** How many contacts a page of the book holds. */
const PAGE_LENGTH = 20

/** The sort keys of a contact: a book is in the order of the names. */
const cursorKeys = z.tuple([z.string().max(200).regex(NO_NULL), z.string().max(200).regex(NO_NULL), z.uuid()])

/**
 * Lists the contacts, a page at a time, with their counts by status, in one query like the applications.
 * @param filter The status, the words searched and the page.
 * @returns The page, what asks for the next one, and the counts.
 */
export async function listContacts(filter: ContactFilter = {}) {
  const database = useDatabase()
  const pattern = filter.search ? searchPattern(filter.search) : undefined
  // A contact has no status of its own: it shows that of its latest application (Spec 28).
  const latest = database.select({ status: applications.status, outcome: applications.outcome, nextAction: applications.nextAction, nextActionAt: applications.nextActionAt })
    .from(applicationContacts).innerJoin(applications, eq(applications.id, applicationContacts.applicationId))
    .where(eq(applicationContacts.contactId, contacts.id)).orderBy(desc(applications.createdAt), desc(applications.id)).limit(1).as('latest')
  const found = database.$with('found').as(database.select({
    id: contacts.id, firstName: contacts.firstName, lastName: contacts.lastName, role: contacts.role, company: contacts.company,
    lastKey: sql<string>`lower(${contacts.lastName})`.as('last_key'), firstKey: sql<string>`lower(${contacts.firstName})`.as('first_key'),
    status: latest.status, outcome: latest.outcome, nextAction: latest.nextAction, nextActionAt: latest.nextActionAt,
  }).from(contacts).leftJoinLateral(latest, sql`true`)
    .where(pattern ? or(ilike(sql`${contacts.firstName} || ' ' || ${contacts.lastName}`, pattern), ilike(contacts.company, pattern)) : undefined))
  const byStatus = database.select({ status: sql<ContactStatus>`coalesce(${found.status}, 'none')`.as('status'), total: count().as('total') }).from(found).groupBy(sql`1`).as('by_status')
  const totals = database.select({ counts: sql<Partial<Record<ContactStatus, number>> | null>`json_object_agg(${byStatus.status}, ${byStatus.total})`.as('counts') }).from(byStatus).as('totals')
  const lastMail = database.select({ template: mails.template, sentAt: mails.sentAt }).from(mails)
    .where(and(eq(mails.contactId, found.id), isNotNull(mails.sentAt))).orderBy(desc(mails.sentAt)).limit(1).as('last_mail')
  const [lastKey, firstKey, id] = filter.after ? readCursor(filter.after, cursorKeys) : []
  const page = database.select({
    id: found.id, firstName: found.firstName, lastName: found.lastName, role: found.role, company: found.company, lastKey: found.lastKey, firstKey: found.firstKey,
    status: found.status, outcome: found.outcome, nextAction: found.nextAction, nextActionAt: found.nextActionAt, lastMail: lastMail.template, lastMailAt: lastMail.sentAt,
  }).from(found).leftJoinLateral(lastMail, sql`true`)
    .where(and(filter.status && eq(found.status, filter.status), id ? sql`(${found.lastKey}, ${found.firstKey}, ${found.id}) > (${lastKey}, ${firstKey}, ${id}::uuid)` : undefined))
    .orderBy(asc(found.lastKey), asc(found.firstKey), asc(found.id))
    .limit(PAGE_LENGTH + 1).as('page')
  const lines = await database.with(found).select({ counts: totals.counts, page: page._.selectedFields }).from(totals).leftJoin(page, sql`true`)
    .orderBy(asc(page.lastKey), asc(page.firstKey), asc(page.id))
  const all = lines.flatMap(({ page: row }) => row ? [row] : [])
  const rows = all.slice(0, PAGE_LENGTH)
  const last = rows.at(-1)
  return {
    rows: rows.map(({ lastKey: _lastKey, firstKey: _firstKey, ...row }) => row),
    next: last && all.length > PAGE_LENGTH ? writeCursor([last.lastKey, last.firstKey, last.id]) : null,
    counts: Object.fromEntries([...APPLICATION_STATUSES, 'none' as const].map(status => [status, lines[0]?.counts?.[status] ?? 0])) as Record<ContactStatus, number>,
  }
}

/**
 * Reads everything the sheet of a contact shows.
 * @param id The contact's id.
 * @returns The person, the applications, the e-mails sent and the letters, or undefined.
 */
export async function getContactSheet(id: string) {
  const database = useDatabase()
  const [[contact], positions, sent, written] = await Promise.all([
    database.select().from(contacts).where(eq(contacts.id, id)),
    database.select({
      id: applications.id, jobTitle: applications.jobTitle, company: applications.company, status: applications.status, outcome: applications.outcome,
      sentVia: applications.sentVia, sentAt: applications.sentAt, nextAction: applications.nextAction, nextActionAt: applications.nextActionAt,
      followUps: count(applicationEvents.id), lastFollowUpAt: max(applicationEvents.happensAt), letterId: letters.id,
    }).from(applicationContacts).innerJoin(applications, eq(applications.id, applicationContacts.applicationId))
      .leftJoin(applicationEvents, and(eq(applicationEvents.applicationId, applications.id), eq(applicationEvents.type, 'follow-up')))
      .leftJoin(letters, eq(letters.applicationId, applications.id))
      .where(eq(applicationContacts.contactId, id)).groupBy(applications.id, letters.id).orderBy(desc(applications.createdAt), desc(applications.id)),
    database.select({ id: mails.id, template: mails.template, subject: mails.subject, sentAt: mails.sentAt }).from(mails)
      .where(and(eq(mails.contactId, id), isNotNull(mails.sentAt))).orderBy(desc(mails.sentAt)),
    database.select({ id: letters.id, state: letters.state, style: letters.style, jobTitle: applications.jobTitle, updatedAt: letters.updatedAt }).from(letters)
      .innerJoin(applications, eq(applications.id, letters.applicationId)).where(eq(letters.contactId, id)).orderBy(desc(letters.updatedAt)),
  ])
  if (!contact) return undefined
  const { objectionTokenHash: _hash, updatedAt: _updatedAt, lastContactAt, ...person } = contact
  return { ...person, deletedOn: retentionEnd(lastContactAt ?? contact.createdAt), applications: positions, mails: sent, letters: written }
}

/**
 * Creates a contact.
 * @param input What Arthur typed, the address in lower case.
 * @returns Its id, or undefined when the address is already in the book.
 */
export async function createContact(input: ContactInput): Promise<string | undefined> {
  return (await useDatabase().insert(contacts).values(input).onConflictDoNothing().returning({ id: contacts.id }))[0]?.id
}

/**
 * Changes the fields of a contact.
 * @param id Its id.
 * @param patch The fields that change.
 * @returns What happened: `taken` when another contact has this address.
 */
export async function updateContact(id: string, patch: ContactPatch): Promise<'saved' | 'unknown' | 'taken'> {
  try {
    const changed = await useDatabase().update(contacts).set({ ...patch, updatedAt: new Date() }).where(eq(contacts.id, id)).returning({ id: contacts.id })
    return changed.length ? 'saved' : 'unknown'
  }
  catch (error) {
    // The index decides, so that two changes at once cannot both pass a check made before.
    if ((error as { cause?: { constraint?: string } }).cause?.constraint === 'contacts_email_index') return 'taken'
    throw error
  }
}

/** What stands for a name taken out of a text: shorter than any name, so that no text goes over its bound. */
const ERASED = '…'

/**
 * Makes a pattern of PostgreSQL that finds a text as it is.
 * @param text The text.
 * @returns Its pattern, whatever its spaces.
 */
const patternOf = (text: string) => text.replace(/[^\p{L}\p{N}\s]/gu, String.raw`\$&`).replace(/\s+/g, String.raw`\s+`)

/**
 * Deletes people with the e-mails and the letters to them, whoever asks: Arthur, an objection, the end of the retention.
 * Their applications stay, without them: the steps that name them lose their note (trigger `contacts_forget_events`),
 * and their full name and their address are taken out of what Arthur typed on these applications and in any letter,
 * and out of the e-mails to the other people of these applications.
 * @param transaction The transaction it belongs to.
 * @param condition Who is deleted.
 * @returns How many were.
 */
export async function deleteContacts(transaction: Transaction, condition: SQL): Promise<number> {
  const people = await transaction.select({ id: contacts.id, firstName: contacts.firstName, lastName: contacts.lastName, email: contacts.email }).from(contacts).where(condition).for('update')
  for (const { id, firstName, lastName, email } of people) {
    const pattern = String.raw`\m(${patternOf(`${firstName} ${lastName}`)}|${patternOf(email)})\M`
    /**
     * Takes the name and the address out of a column.
     * @param column The column.
     * @returns Its new value.
     */
    const without = (column: PgColumn) => sql`regexp_replace(${column}, ${pattern}, ${ERASED}, 'gi')`
    /**
     * Takes the name and the address out of a list of texts.
     * @param column The column.
     * @returns Its new value, in the same order.
     */
    const withoutInEach = (column: PgColumn) => sql`array(select regexp_replace(line, ${pattern}, ${ERASED}, 'gi') from unnest(${column}) with ordinality as lines(line, position) order by position)`
    const theirs = transaction.select({ id: applicationContacts.applicationId }).from(applicationContacts).where(eq(applicationContacts.contactId, id))
    await transaction.update(applicationEvents).set({ note: without(applicationEvents.note) }).where(inArray(applicationEvents.applicationId, theirs))
    // Before the applications, as when a sending is noted.
    const { message, preheader, html, text } = mails
    await transaction.update(mails)
      .set({ subject: without(mails.subject), preheader: without(preheader), message: without(message), html: without(html), text: without(text) }).where(inArray(mails.applicationId, theirs))
    // Not a change of the application: its own three years go on.
    await transaction.update(applications)
      .set({ notes: without(applications.notes), nextAction: without(applications.nextAction), offerText: without(applications.offerText), updatedAt: sql`${applications.updatedAt}` }).where(inArray(applications.id, theirs))
    // Any letter: the copy of a letter to them may still name them, on an application that is not theirs.
    // It counts as a change, so that an editor left open cannot save the name back.
    const { subject, greeting, paragraphs, closing, recipient } = letters
    await transaction.update(letters)
      .set({ subject: without(subject), greeting: without(greeting), closing: without(closing), paragraphs: withoutInEach(paragraphs), recipient: withoutInEach(recipient) })
      .where(sql`concat_ws(' ', ${subject}, ${greeting}, ${closing}, array_to_string(${paragraphs}, ' '), array_to_string(${recipient}, ' ')) ~* ${pattern}`)
  }
  if (people.length) await transaction.delete(contacts).where(inArray(contacts.id, people.map(({ id }) => id)))
  return people.length
}

/**
 * Deletes a contact.
 * @param id Its id.
 * @returns False when there is no such contact.
 */
export const deleteContact = async (id: string): Promise<boolean> => await useDatabase().transaction(transaction => deleteContacts(transaction, eq(contacts.id, id))) > 0

/**
 * Reads everything kept on a person (Spec 21, “Rights”).
 * @param id The contact's id.
 * @returns The person, the applications, the steps that name them, the e-mails and the letters, or undefined.
 */
export async function exportContact(id: string) {
  const database = useDatabase()
  const [[contact], positions, steps, sent, written] = await Promise.all([
    database.select().from(contacts).where(eq(contacts.id, id)),
    database.select({ jobTitle: applications.jobTitle, company: applications.company, kind: applications.kind, status: applications.status, sentAt: applications.sentAt, isMain: applicationContacts.isMain })
      .from(applicationContacts).innerJoin(applications, eq(applications.id, applicationContacts.applicationId)).where(eq(applicationContacts.contactId, id)).orderBy(asc(applications.createdAt)),
    database.select({ type: applicationEvents.type, happensAt: applicationEvents.happensAt, interviewFormat: applicationEvents.interviewFormat, note: applicationEvents.note, jobTitle: applications.jobTitle })
      .from(applicationEvents).innerJoin(applications, eq(applications.id, applicationEvents.applicationId)).where(or(
        // Those the deletion of the person clears (trigger `contacts_forget_events`).
        eq(applicationEvents.contactId, id),
        inArray(applicationEvents.mailId, database.select({ id: mails.id }).from(mails).where(eq(mails.contactId, id))),
        inArray(applicationEvents.letterId, database.select({ id: letters.id }).from(letters).where(eq(letters.contactId, id))),
      )).orderBy(asc(applicationEvents.happensAt)),
    database.select().from(mails).where(eq(mails.contactId, id)).orderBy(asc(mails.createdAt)),
    database.select().from(letters).where(eq(letters.contactId, id)).orderBy(asc(letters.createdAt)),
  ])
  if (!contact) return undefined
  // What is left out is named, so that a new column is exported: the ids and the hash say nothing of the person.
  const { id: _id, objectionTokenHash: _hash, ...person } = contact
  return {
    person,
    applications: positions,
    steps,
    mails: sent.map(({ id: _id, applicationId: _applicationId, contactId: _contactId, ...mail }) => mail),
    letters: written.map(({ id: _id, applicationId: _applicationId, contactId: _contactId, ...letter }) => letter),
  }
}
