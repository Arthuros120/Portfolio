import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import type { LetterState } from '../../shared/admin/letterRows'
import type { LetterFilter } from '../../shared/admin/letters'
import { copyLetter, letterRecipient, startLetter } from '../../shared/admin/letterStart'
import { LETTER_STATES } from '../../shared/admin/vocabulary'
import { applicationContacts, applications, contacts, letterBlocks, letters } from '../database/schema'
import { useDatabase } from '../utils/database'
import { readCursor, writeCursor } from '../utils/listCursor'
import { searchPattern } from '../utils/searchPattern'
import type { Transaction } from './applicationPeople'

/** How many letters a page of the list holds. */
const PAGE_LENGTH = 20

/** The sort keys of a letter: the last changed first. */
const cursorKeys = z.tuple([z.iso.datetime(), z.uuid()])

// To the millisecond, as the cursor carries it.
const changedKey = sql<Date>`date_trunc('milliseconds', ${letters.updatedAt})`.mapWith(letters.updatedAt)

/**
 * Lists the letters, a page at a time, with their counts by state, in one query like the applications.
 * @param filter The state, the words searched and the page.
 * @returns The page, what asks for the next one, and the counts.
 */
export async function listLetters(filter: LetterFilter = {}) {
  const database = useDatabase()
  const pattern = filter.search && searchPattern(filter.search)
  const isFound = pattern ? or(ilike(applications.jobTitle, pattern), ilike(applications.company, pattern)) : undefined
  const byState = database.select({ state: letters.state, total: count().as('total') }).from(letters)
    .innerJoin(applications, eq(applications.id, letters.applicationId)).where(isFound).groupBy(letters.state).as('by_state')
  const totals = database.select({ counts: sql<Partial<Record<LetterState, number>> | null>`json_object_agg(${byState.state}, ${byState.total})`.as('counts') }).from(byState).as('totals')
  const [changedAt, id] = filter.after ? readCursor(filter.after, cursorKeys) : []
  const page = database.select({
    id: letters.id, applicationId: letters.applicationId, company: applications.company, jobTitle: applications.jobTitle,
    contact: sql<string | null>`${contacts.firstName} || ' ' || ${contacts.lastName}`.as('contact'),
    language: letters.language, style: letters.style, state: letters.state, updatedAt: changedKey.as('changed_at'), exportedAt: letters.exportedAt, sentAt: letters.sentAt,
  }).from(letters)
    .innerJoin(applications, eq(applications.id, letters.applicationId))
    .leftJoin(contacts, eq(contacts.id, letters.contactId))
    .where(and(isFound, filter.state && eq(letters.state, filter.state), id ? sql`(${changedKey}, ${letters.id}) < (${changedAt}::timestamptz, ${id}::uuid)` : undefined))
    .orderBy(desc(changedKey), desc(letters.id)).limit(PAGE_LENGTH + 1).as('page')
  const lines = await database.select({ counts: totals.counts, page: page._.selectedFields }).from(totals).leftJoin(page, sql`true`).orderBy(desc(page.updatedAt), desc(page.id))
  const found = lines.flatMap(({ page: row }) => row ? [row] : [])
  const rows = found.slice(0, PAGE_LENGTH)
  const last = rows.at(-1)
  return {
    rows,
    next: last && found.length > PAGE_LENGTH ? writeCursor([last.updatedAt, last.id]) : null,
    counts: Object.fromEntries(LETTER_STATES.map(state => [state, lines[0]?.counts?.[state] ?? 0])) as Record<LetterState, number>,
  }
}

/**
 * Reads one letter, with the names of its application.
 * @param id Its id.
 * @returns The letter, or undefined.
 */
export async function getLetter(id: string) {
  const [found] = await useDatabase().select({ letter: letters, company: applications.company, jobTitle: applications.jobTitle }).from(letters)
    .innerJoin(applications, eq(applications.id, letters.applicationId)).where(eq(letters.id, id))
  return found && { ...found.letter, company: found.company, jobTitle: found.jobTitle }
}

/** What came of a new letter: its id, or why there is none. */
export type NewLetter = { id: string } | 'unknown' | 'taken'

/**
 * Reads who a letter is for: the application, held until the letter is written, and its main contact.
 * @param transaction The transaction of the letter.
 * @param applicationId The application.
 * @returns Both; the person is undefined without a main contact.
 */
async function readAddressee(transaction: Transaction, applicationId: string) {
  // The person first, as when a contact is deleted: in the other order, the two could wait for each other.
  const [person] = await transaction.select({ id: contacts.id, firstName: contacts.firstName, lastName: contacts.lastName, role: contacts.role, language: contacts.language })
    .from(applicationContacts).innerJoin(contacts, eq(contacts.id, applicationContacts.contactId))
    .where(and(eq(applicationContacts.applicationId, applicationId), eq(applicationContacts.isMain, true)))
    // Held too: a person deleted meanwhile takes the letter along, instead of leaving it a name.
    .for('key share', { of: contacts })
  const [application] = await transaction.select().from(applications).where(eq(applications.id, applicationId)).for('update')
  return { application, person }
}

/**
 * Adds a letter to an application.
 * @param transaction The transaction it belongs to.
 * @param letter The letter.
 * @returns Its id, or `taken` when the application already has one.
 */
async function addLetter(transaction: Transaction, letter: typeof letters.$inferInsert): Promise<NewLetter> {
  const [added] = await transaction.insert(letters).values(letter).onConflictDoNothing({ target: letters.applicationId }).returning({ id: letters.id })
  if (!added) return 'taken'
  // A letter is work on its application, whose three years start again (Spec 28).
  await transaction.update(applications).set({ updatedAt: new Date() }).where(eq(applications.id, letter.applicationId))
  return added
}

/**
 * Writes the first letter of an application, from its job, its main contact and the default base paragraphs (Spec 26).
 * @param applicationId The application.
 * @returns The letter's id, `unknown` without such an application, `taken` when it already has a letter.
 */
export async function createLetter(applicationId: string): Promise<NewLetter> {
  return useDatabase().transaction(async (transaction) => {
    const { application, person } = await readAddressee(transaction, applicationId)
    if (!application) return 'unknown'
    const language = person?.language ?? 'fr'
    const defaults = await transaction.select({ part: letterBlocks.part, text: letterBlocks.text }).from(letterBlocks)
      .where(and(eq(letterBlocks.language, language), eq(letterBlocks.isDefault, true)))
    return addLetter(transaction, {
      applicationId, contactId: person?.id, recipient: letterRecipient(application, person), language, placeAndDate: '', ...startLetter(application, language, defaults),
    })
  })
}

/**
 * Copies a letter for another application, under the names of that one.
 * @param id The letter to copy.
 * @param applicationId The application of the new letter.
 * @returns The new letter's id, `unknown` when one of the two does not exist, `taken` when the application already has a letter.
 */
export async function duplicateLetter(id: string, applicationId: string): Promise<NewLetter> {
  return useDatabase().transaction(async (transaction) => {
    const { application, person } = await readAddressee(transaction, applicationId)
    const [source] = await transaction.select({
      letter: letters, company: applications.company, jobTitle: applications.jobTitle,
      person: { firstName: contacts.firstName, lastName: contacts.lastName, role: contacts.role },
    }).from(letters).innerJoin(applications, eq(applications.id, letters.applicationId)).leftJoin(contacts, eq(contacts.id, letters.contactId)).where(eq(letters.id, id))
    if (!application || !source) return 'unknown'
    const { language, style, paragraphs, closing, draftedByModel } = source.letter
    const text = copyLetter({ language, paragraphs, closing, company: source.company, jobTitle: source.jobTitle, person: source.person ?? undefined }, application)
    // What the model wrote is to read again: it was read for another job.
    return addLetter(transaction, { applicationId, contactId: person?.id, recipient: letterRecipient(application, person), language, style, placeAndDate: '', draftedByModel, ...text })
  })
}

/**
 * Deletes a letter; its application stays.
 * @param id Its id.
 * @returns False when there is no such letter.
 */
export const deleteLetter = async (id: string): Promise<boolean> => (await useDatabase().delete(letters).where(eq(letters.id, id)).returning({ id: letters.id })).length > 0
