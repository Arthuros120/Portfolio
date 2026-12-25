import { and, asc, desc, eq, inArray, ne, sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import type { MailDraftInput, MailNext } from '../../shared/admin/mailInputs'
import { carriesLetter } from '../../shared/admin/letterMail'
import { nextStatus } from '../../shared/admin/statusRules'
import { applicationContacts, applicationEvents, applications, contacts, letters, mails, passkeys, suppressions } from '../database/schema'
import { useDatabase } from '../utils/database'
import { touchPerson } from './applicationPeople'
import type { Transaction } from './applicationPeople'

/** An e-mail with its application, its person, and what the refusals read. */
export type MailContext = NonNullable<Awaited<ReturnType<typeof readMailContext>>>

/** What may read: the database, or the transaction of a sending. */
type Reader = Transaction | ReturnType<typeof useDatabase>

/** The start of the day in Paris, when the daily cap starts again. */
const today = sql`date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris'`

/**
 * Keeps the e-mails that count in the daily cap: those sent, and those that may have left.
 * @param dayStart The start of the day.
 * @returns The condition.
 */
export const countsInCap = (dayStart: SQL): SQL => sql`${mails.state} in ('sent', 'sending') and coalesce(${mails.sentAt}, ${mails.attemptedAt}) >= ${dayStart}`

/**
 * Counts the follow-ups of an application, those he sent himself included.
 * @param applicationId The application, or its column.
 * @returns The number.
 */
const followUpsOf = (applicationId: typeof applications.id | typeof mails.applicationId) =>
  sql<number>`(select count(*)::int from ${applicationEvents} where ${applicationEvents.applicationId} = ${applicationId} and ${applicationEvents.type} = 'follow-up')`

/** The follow-ups of an e-mail's application that are leaving, or may have left: they have no step yet. */
const leavingFollowUps = sql<number>`(select count(*)::int from ${mails} as leaving where leaving.application_id = ${mails.applicationId} and leaving.template = 'follow-up' and leaving.state = 'sending')`

/**
 * Keeps an attempt to send an e-mail, not the one that came after it.
 * @param id The e-mail.
 * @param attemptedAt When the attempt started.
 * @returns The condition.
 */
const isAttempt = (id: string, attemptedAt: Date) => and(eq(mails.id, id), eq(mails.state, 'sending'), eq(mails.attemptedAt, attemptedAt))

/**
 * Reads what the composer opens with.
 * @param applicationId The application.
 * @returns The application, its people, the main one first, the e-mails that have not left and its letter; undefined when there is none.
 */
export async function readComposer(applicationId: string) {
  const database = useDatabase()
  const [[application], people, unsent, [letter]] = await Promise.all([
    database.select({ application: applications, followUps: followUpsOf(applications.id) }).from(applications).where(eq(applications.id, applicationId)),
    database.select({ id: contacts.id, name: sql<string>`${contacts.firstName} || ' ' || ${contacts.lastName}`, email: contacts.email, language: contacts.language })
      .from(applicationContacts).innerJoin(contacts, eq(contacts.id, applicationContacts.contactId))
      .where(eq(applicationContacts.applicationId, applicationId)).orderBy(desc(applicationContacts.isMain), asc(contacts.lastName)),
    database.select().from(mails).where(and(eq(mails.applicationId, applicationId), ne(mails.state, 'sent'))),
    database.select().from(letters).where(eq(letters.applicationId, applicationId)),
  ])
  return application && { ...application, people, unsent, letter }
}

/**
 * Keeps what he types: one unsent e-mail at most per person of an application.
 * @param applicationId The application.
 * @param input The person and the draft.
 * @returns The id of the e-mail; `missing` when that person is not on the application, `sending` while it may be leaving.
 */
export async function saveDraft(applicationId: string, input: MailDraftInput): Promise<{ id: string } | 'missing' | 'sending'> {
  const { contactId, ...draft } = input
  return useDatabase().transaction(async (transaction) => {
    // Locked, so that two saves at once do not make two drafts.
    const [link] = await transaction.select().from(applicationContacts)
      .where(and(eq(applicationContacts.applicationId, applicationId), eq(applicationContacts.contactId, contactId))).for('update')
    if (!link) return 'missing'
    const [mail] = await transaction.select({ id: mails.id, state: mails.state }).from(mails)
      .where(and(eq(mails.applicationId, applicationId), eq(mails.contactId, contactId), ne(mails.state, 'sent'))).for('update')
    if (mail?.state === 'sending') return 'sending'
    const [saved] = mail
      ? await transaction.update(mails).set(draft).where(eq(mails.id, mail.id)).returning({ id: mails.id })
      : await transaction.insert(mails).values({ applicationId, contactId, ...draft }).returning({ id: mails.id })
    return saved!
  })
}

/**
 * Reads an e-mail and all that decides whether it may leave.
 * @param id The e-mail.
 * @param hashEmail Writes an address as the list of objections keeps it.
 * @param database What reads.
 * @returns The e-mail, its application and its person, or undefined.
 */
export async function readMailContext(id: string, hashEmail: (email: string) => string, database: Reader = useDatabase()) {
  const [found] = await database.select({
    mail: mails, application: applications, contact: contacts,
    followUps: sql<number>`${followUpsOf(mails.applicationId)} + ${leavingFollowUps}`,
    isOnApplication: sql<boolean>`exists (select 1 from ${applicationContacts} where ${applicationContacts.applicationId} = ${mails.applicationId} and ${applicationContacts.contactId} = ${mails.contactId})`,
    sentToday: sql<number>`(select count(*)::int from ${mails} where ${countsInCap(today)})`,
  }).from(mails).innerJoin(applications, eq(applications.id, mails.applicationId)).innerJoin(contacts, eq(contacts.id, mails.contactId)).where(eq(mails.id, id))
  return found && { ...found, hasObjected: await database.$count(suppressions, eq(suppressions.emailHash, hashEmail(found.contact.email))) > 0 }
}

/**
 * Locks the person of an e-mail. Always before the e-mail and the application, as a deletion does: two orders would block
 * each other.
 * @param transaction The transaction.
 * @param id The e-mail.
 */
async function lockPerson(transaction: Transaction, id: string): Promise<void> {
  await transaction.select({ id: contacts.id }).from(contacts)
    .where(inArray(contacts.id, transaction.select({ id: mails.contactId }).from(mails).where(eq(mails.id, id)))).for('update')
}

/**
 * Takes an e-mail out of the drafts before the mail server is called. One sending at a time holds the passkeys,
 * which every session needs, so that the daily cap is counted with those that are leaving: the advisory locks of
 * PostgreSQL are not reliable at Scaleway (Spec 21), those on rows are; the person is locked too, so that an objection comes before or after.
 * @param id The e-mail.
 * @param hashEmail Writes an address as the list of objections keeps it.
 * @param prepare Checks the e-mail and gives what is stored of it; it throws to refuse, and nothing is changed.
 * @returns What `prepare` gives with the start of this attempt, or undefined when there is no such e-mail.
 */
export async function reserveSending<Prepared extends { stored: { html: string, text: string }, objectionTokenHash: string | null }>(
  id: string, hashEmail: (email: string) => string, prepare: (context: MailContext) => Promise<Prepared>,
): Promise<Prepared & { attemptedAt: Date } | undefined> {
  return useDatabase().transaction(async (transaction) => {
    await transaction.select({ id: passkeys.id }).from(passkeys).orderBy(passkeys.id).for('no key update')
    await lockPerson(transaction, id)
    await transaction.select({ id: mails.id }).from(mails).where(eq(mails.id, id)).for('update')
    const context = await readMailContext(id, hashEmail, transaction)
    if (!context) return undefined
    const prepared = await prepare(context)
    const { stored, objectionTokenHash } = prepared
    const attemptedAt = new Date()
    await transaction.update(mails).set({ ...stored, state: 'sending', attemptedAt, error: null }).where(eq(mails.id, id))
    if (objectionTokenHash) await transaction.update(contacts).set({ objectionTokenHash }).where(eq(contacts.id, context.contact.id))
    return { ...prepared, attemptedAt }
  })
}

/**
 * Notes that an e-mail did not leave: it can be sent again.
 * @param id The e-mail.
 * @param attemptedAt When this attempt started.
 * @param error What the mail server said.
 * @returns False when it was not leaving.
 */
export async function recordFailure(id: string, attemptedAt: Date, error: string): Promise<boolean> {
  return (await useDatabase().update(mails).set({ state: 'failed', error, html: '', text: '' })
    .where(isAttempt(id, attemptedAt)).returning({ id: mails.id })).length > 0
}

/**
 * Keeps why nobody knows whether an e-mail left; it stays `sending` until Arthur says.
 * @param id The e-mail.
 * @param attemptedAt When this attempt started.
 * @param error What happened.
 */
export async function recordDoubt(id: string, attemptedAt: Date, error: string): Promise<void> {
  await useDatabase().update(mails).set({ error }).where(isAttempt(id, attemptedAt))
}

/**
 * Marks the letter of an application as sent when an e-mail left with its text (Spec 26, “States”); one already sent keeps
 * its date.
 * @param transaction The transaction, which holds the application.
 * @param applicationId The application.
 * @param message The message sent.
 * @param sentAt When it left.
 */
async function markLetterCarried(transaction: Transaction, applicationId: string, message: string, sentAt: Date): Promise<void> {
  const [letter] = await transaction.select({ id: letters.id, paragraphs: letters.paragraphs }).from(letters)
    .where(and(eq(letters.applicationId, applicationId), ne(letters.state, 'sent'))).for('update')
  if (letter && carriesLetter(message, letter.paragraphs)) await transaction.update(letters).set({ state: 'sent', sentAt }).where(eq(letters.id, letter.id))
}

/**
 * Notes that an e-mail left, with what it changes in its application: its trail, and for the first one its status, the way
 * it left and the CV (Spec 28).
 * @param id The e-mail.
 * @param attemptedAt When this attempt started.
 * @param sending What is known of it.
 * @param sending.providerMessageId Its id at the mail server, when it answered.
 * @param sending.cvBuiltOn The day the CV was printed.
 * @param next What the application waits for now.
 * @returns False when it was not leaving, or was deleted in the meantime.
 */
export async function recordSending(id: string, attemptedAt: Date, sending: { providerMessageId: string | null, cvBuiltOn: string | null }, next: MailNext): Promise<boolean> {
  return useDatabase().transaction(async (transaction) => {
    await lockPerson(transaction, id)
    const [mail] = await transaction.update(mails)
      .set({ state: 'sent', sentAt: sql`${mails.attemptedAt}`, providerMessageId: sending.providerMessageId, error: null })
      .where(isAttempt(id, attemptedAt)).returning()
    if (!mail) return false
    const { applicationId, contactId, template, cvFile } = mail
    const sentAt = mail.sentAt!
    await touchPerson(transaction, applicationId, sentAt, contactId)
    // Thanks are no step of an application: the contact's history shows them.
    if (template === 'thank-you') return true
    const type = template === 'follow-up' ? 'follow-up' : 'sent'
    const [application] = await transaction.select({ status: applications.status, sentAt: applications.sentAt }).from(applications).where(eq(applications.id, applicationId)).for('update')
    const status = nextStatus(application!, { type, isByMail: true })
    const isFirst = type === 'sent' && !application!.sentAt
    await transaction.update(applications)
      .set({ status, ...next, ...(isFirst && { sentVia: 'site-mail', sentAt, cvFile, cvBuiltOn: cvFile && sending.cvBuiltOn }), updatedAt: new Date() })
      .where(eq(applications.id, applicationId))
    await transaction.insert(applicationEvents).values({ applicationId, contactId, mailId: id, type, happensAt: sentAt, status: status === application!.status ? null : status })
    if (type === 'sent') await markLetterCarried(transaction, applicationId, mail.message, sentAt)
    return true
  })
}

/**
 * Reads an e-mail as it was sent.
 * @param id The e-mail.
 * @returns It, or undefined when it has not left.
 */
export async function readSentMail(id: string) {
  const [found] = await useDatabase().select({
    subject: mails.subject, html: mails.html, text: mails.text, sentAt: mails.sentAt, email: contacts.email,
    name: sql<string>`${contacts.firstName} || ' ' || ${contacts.lastName}`, applicationId: mails.applicationId, jobTitle: applications.jobTitle, company: applications.company,
  }).from(mails).innerJoin(contacts, eq(contacts.id, mails.contactId)).innerJoin(applications, eq(applications.id, mails.applicationId))
    .where(and(eq(mails.id, id), eq(mails.state, 'sent')))
  return found
}
