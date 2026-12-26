import { and, asc, count, desc, eq, ilike, notExists, or, sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import { z } from 'zod'
import type { ApplicationStatus } from '../../shared/admin/applicationRows'
import type { ApplicationEventInput, ApplicationFilter, ApplicationInput, ApplicationPatch, StatusChange } from '../../shared/admin/applications'
import { APPLICATION_STATUSES } from '../../shared/admin/vocabulary'
import { applicationContacts, applicationEvents, applications, contacts, letters } from '../database/schema'
import { useDatabase } from '../utils/database'
import { readCursor, writeCursor } from '../utils/listCursor'
import { searchPattern } from '../utils/searchPattern'
import { touchPerson } from './applicationPeople'
import type { Transaction } from './applicationPeople'
import { applicationsEndingBefore } from './retention'

/** An application, as the database holds it. */
export type Application = typeof applications.$inferSelect

/** How many applications a page of the list holds. */
const PAGE_LENGTH = 20

/** The date of what has none: after all the others. */
const NEVER = '9999-12-31T00:00:00.000Z'

/** The full name of a contact. */
const fullName = sql<string | null>`${contacts.firstName} || ' ' || ${contacts.lastName}`

/** The sort keys of an application: the closed ones last, then the next action, then the newest. */
const cursorKeys = z.tuple([z.boolean(), z.iso.datetime(), z.iso.datetime(), z.uuid()])

// To the millisecond, as the cursor carries them: a finer date would show its application twice.
const nextActionKey = sql<Date>`coalesce(date_trunc('milliseconds', ${applications.nextActionAt}), ${NEVER}::timestamptz)`.mapWith(applications.nextActionAt)
const createdKey = sql<Date>`date_trunc('milliseconds', ${applications.createdAt})`.mapWith(applications.createdAt)
const closedKey = sql<boolean>`(${applications.status} = 'closed')`

/**
 * Keeps what comes after a cursor. The newest come first, hence the dates of creation compared the other way round.
 * @param cursor The cursor.
 * @returns The condition.
 */
function isAfter(cursor: string): SQL {
  const [isClosed, nextActionAt, createdAt, id] = readCursor(cursor, cursorKeys)
  return sql`(${closedKey}, ${nextActionKey}, ${createdAt}::timestamptz - ${createdKey}, ${applications.id}) > (${isClosed}, ${nextActionAt}::timestamptz, interval '0', ${id}::uuid)`
}

/**
 * Lists the applications, a page at a time, with their counts by status. One query for the whole screen (Spec 21, “Fast
 * by construction”): the counts are a line of their own, there even when no application matches.
 * @param filter The status, the words searched and the page.
 * @returns The page, what asks for the next one, and the counts.
 */
export async function listApplications(filter: ApplicationFilter = {}) {
  const database = useDatabase()
  const pattern = filter.search && searchPattern(filter.search)
  const isFound = and(
    pattern ? or(ilike(applications.jobTitle, pattern), ilike(applications.company, pattern)) : undefined,
    filter.letter ? notExists(database.select({ id: letters.id }).from(letters).where(eq(letters.applicationId, applications.id))) : undefined,
  )
  const byStatus = database.select({ status: applications.status, total: count().as('total') }).from(applications).where(isFound).groupBy(applications.status).as('by_status')
  const totals = database.select({ counts: sql<Partial<Record<ApplicationStatus, number>> | null>`json_object_agg(${byStatus.status}, ${byStatus.total})`.as('counts') }).from(byStatus).as('totals')
  const page = database.select({
    id: applications.id, jobTitle: applications.jobTitle, company: applications.company, place: applications.place, contract: applications.contract,
    status: applications.status, outcome: applications.outcome, sentVia: applications.sentVia, sentAt: applications.sentAt,
    nextAction: applications.nextAction, nextActionAt: applications.nextActionAt, createdAt: applications.createdAt,
    contact: fullName.as('contact'),
    followUps: sql<number>`(select count(*)::int from ${applicationEvents} where ${applicationEvents.applicationId} = ${applications.id} and ${applicationEvents.type} = 'follow-up')`.as('follow_ups'),
    rank: sql<number>`row_number() over (order by ${closedKey}, ${nextActionKey}, ${createdKey} desc, ${applications.id})`.as('rank'),
  }).from(applications)
    .leftJoin(applicationContacts, and(eq(applicationContacts.applicationId, applications.id), eq(applicationContacts.isMain, true)))
    .leftJoin(contacts, eq(contacts.id, applicationContacts.contactId))
    .where(and(isFound, filter.status && eq(applications.status, filter.status), filter.after ? isAfter(filter.after) : undefined))
    .orderBy(sql`rank`)
    // One more than shown, which says whether there is a next page.
    .limit(PAGE_LENGTH + 1)
    .as('page')
  const lines = await database.select({ counts: totals.counts, page: page._.selectedFields }).from(totals).leftJoin(page, sql`true`).orderBy(asc(page.rank))
  const found = lines.flatMap(({ page: row }) => row ? [row] : [])
  const rows = found.slice(0, PAGE_LENGTH)
  const last = rows.at(-1)
  return {
    rows: rows.map(({ createdAt: _createdAt, rank: _rank, ...row }) => row),
    next: last && found.length > PAGE_LENGTH ? writeCursor([last.status === 'closed', last.nextActionAt ?? NEVER, last.createdAt, last.id]) : null,
    counts: Object.fromEntries(APPLICATION_STATUSES.map(status => [status, lines[0]?.counts?.[status] ?? 0])) as Record<ApplicationStatus, number>,
  }
}

/**
 * Reads one application.
 * @param id Its id.
 * @returns The application, or undefined.
 */
export async function getApplication(id: string): Promise<Application | undefined> {
  return (await useDatabase().select().from(applications).where(eq(applications.id, id)))[0]
}

/**
 * Reads everything about one application, for its sheet.
 * @param id Its id.
 * @returns The application, its people, its trail and its letter, or undefined.
 */
export async function getApplicationSheet(id: string) {
  const database = useDatabase()
  const [application, people, steps, [letter]] = await Promise.all([
    getApplication(id),
    database.select({ id: contacts.id, name: fullName, role: contacts.role, isMain: applicationContacts.isMain })
      .from(applicationContacts).innerJoin(contacts, eq(contacts.id, applicationContacts.contactId))
      .where(eq(applicationContacts.applicationId, id)).orderBy(desc(applicationContacts.isMain), asc(contacts.lastName)),
    database.select({
      id: applicationEvents.id, type: applicationEvents.type, happensAt: applicationEvents.happensAt, status: applicationEvents.status,
      interviewFormat: applicationEvents.interviewFormat, contact: fullName, note: applicationEvents.note, isByMail: sql<boolean>`${applicationEvents.mailId} is not null`, mailId: applicationEvents.mailId,
    }).from(applicationEvents).leftJoin(contacts, eq(contacts.id, applicationEvents.contactId))
      .where(eq(applicationEvents.applicationId, id)).orderBy(desc(applicationEvents.happensAt), desc(applicationEvents.createdAt)),
    database.select({ id: letters.id, state: letters.state, style: letters.style, updatedAt: letters.updatedAt }).from(letters).where(eq(letters.applicationId, id)),
  ])
  return application && { ...application, people, steps, letter: letter ?? null }
}

/**
 * Creates an application, “À préparer”, with the first event of its trail.
 * @param input What Arthur typed.
 * @returns The application.
 */
export async function createApplication(input: ApplicationInput): Promise<Application> {
  return useDatabase().transaction(async (transaction) => {
    const [application] = await transaction.insert(applications).values(input).returning()
    await transaction.insert(applicationEvents).values({ applicationId: application!.id, type: 'created' })
    return application!
  })
}

/**
 * Changes the fields of an application.
 * @param id Its id.
 * @param patch The fields that change.
 * @returns The application, or undefined when there is none.
 */
export async function updateApplication(id: string, patch: ApplicationPatch): Promise<Application | undefined> {
  // Named one by one by the schema of the route, so that a patch without any field is still a valid command.
  return (await useDatabase().update(applications).set({ ...patch, updatedAt: new Date() }).where(eq(applications.id, id)).returning())[0]
}

/** The event that says a status was reached. Going back to one, or to an interview, is a plain change of status. */
const EVENT_OF_STATUS = { 'to-prepare': 'status-changed', 'sent': 'sent', 'answered': 'answered', 'interview': 'status-changed', 'offer': 'offer', 'closed': 'closed' } as const

/** What a change of status replaced, with its event: enough to take the change back. */
export interface StatusUndo extends Pick<Application, 'status' | 'outcome' | 'nextAction' | 'nextActionAt'> { eventId: string }

/** How long a change of status can be taken back: the time of a slip, not a way to rewrite the trail. */
const UNDO_LENGTH = 10 * 60 * 1000

/**
 * Changes the status of an application and adds the event to its trail, both or neither.
 * @param id Its id.
 * @param change The new status, whichever it was before, with how it ended for `closed`, how it left for a first
 * `sent`, and what comes next.
 * @returns The application with what takes the change back, or undefined when there is none.
 */
export async function setStatus(id: string, change: StatusChange): Promise<Application & { undo: StatusUndo } | undefined> {
  const { status, outcome = null, sentVia, sentAt = new Date(), cvFile, ...next } = change
  return useDatabase().transaction(async (transaction) => {
    const [before] = await transaction
      .select({ sentAt: applications.sentAt, status: applications.status, outcome: applications.outcome, nextAction: applications.nextAction, nextActionAt: applications.nextActionAt })
      .from(applications).where(eq(applications.id, id)).for('update')
    if (!before) return undefined
    const isFirstSending = status === 'sent' && !before.sentAt
    const [application] = await transaction.update(applications)
      .set({ status, outcome, ...next, ...(isFirstSending && { sentAt, sentVia, cvFile }) })
      .where(eq(applications.id, id)).returning()
    const type = status === 'sent' && !isFirstSending ? 'status-changed' : EVENT_OF_STATUS[status]
    const [event] = await transaction.insert(applicationEvents)
      .values({ applicationId: id, type, status, happensAt: isFirstSending ? sentAt : new Date() }).returning({ id: applicationEvents.id })
    if (isFirstSending || status === 'answered' || status === 'offer') await touchPerson(transaction, id, isFirstSending ? sentAt : new Date())
    const { sentAt: _sentAt, ...replaced } = before
    return { ...application!, undo: { ...replaced, eventId: event!.id } }
  })
}

/**
 * Takes back a change of status made a moment ago: its event leaves the trail and the application gets back what it
 * held. Only the last step of the trail can go, and never one an e-mail of the site wrote. The date of the last exchange
 * with the person stays: it only makes the retention start again a moment later (Spec 21).
 * @param id The application's id.
 * @param undo What `setStatus` gave.
 * @returns False when there is nothing to take back any more.
 */
export async function undoStatus(id: string, undo: StatusUndo): Promise<boolean> {
  const { eventId, ...replaced } = undo
  return useDatabase().transaction(async (transaction) => {
    const [application] = await transaction.select({ id: applications.id }).from(applications).where(eq(applications.id, id)).for('update')
    if (!application) return false
    const [last] = await transaction.select().from(applicationEvents)
      .where(eq(applicationEvents.applicationId, id)).orderBy(desc(applicationEvents.createdAt), desc(applicationEvents.id)).limit(1)
    const isTheChange = last?.id === eventId && last.status !== null && !last.mailId && last.type !== 'interview'
    if (!isTheChange || Date.now() - last.createdAt.getTime() > UNDO_LENGTH) return false
    await transaction.delete(applicationEvents).where(eq(applicationEvents.id, eventId))
    // `sent` is the event of a first sending only: the application had not left before it.
    await transaction.update(applications)
      .set({ ...replaced, ...(last.type === 'sent' && { sentAt: null, sentVia: null, cvFile: null }) })
      .where(eq(applications.id, id))
    return true
  })
}

/**
 * Adds a step to the trail of an application, which counts as a change of the application.
 * @param id The application's id.
 * @param event The step, with the status and the next action it brings.
 * @returns False when there is no such application, or when the person is not on it.
 */
export async function addEvent(id: string, event: ApplicationEventInput): Promise<boolean> {
  const { status, nextAction, nextActionAt, contactId, ...step } = event
  return useDatabase().transaction(async (transaction) => {
    // Only a person of this application can be named: the note of the others would stay after they are deleted.
    const isKnown = !contactId || await transaction.$count(applicationContacts, and(eq(applicationContacts.applicationId, id), eq(applicationContacts.contactId, contactId))) > 0
    if (!isKnown) return false
    const changed = await transaction.update(applications)
      .set({ ...(status && { status, outcome: null }), nextAction, nextActionAt, updatedAt: new Date() })
      .where(eq(applications.id, id)).returning({ id: applications.id })
    if (changed.length === 0) return false
    await transaction.insert(applicationEvents).values({ ...step, status, contactId, applicationId: id })
    await touchPerson(transaction, id, step.happensAt ?? new Date(), contactId)
    return true
  })
}

/**
 * Deletes the applications whose retention is over, with their trail, their e-mails and their letter.
 * @param transaction The transaction it belongs to.
 * @param now The moment.
 * @returns How many were.
 */
export async function deleteOldApplications(transaction: Transaction, now: Date): Promise<number> {
  return (await transaction.delete(applications).where(applicationsEndingBefore(sql`${now.toISOString()}::timestamptz`))).rowCount ?? 0
}

/**
 * Deletes an application, with its trail, its e-mails and its letter (foreign keys).
 * @param id Its id.
 * @returns What it was, or undefined when there is none.
 */
export async function deleteApplication(id: string): Promise<Pick<Application, 'jobTitle' | 'company'> | undefined> {
  return (await useDatabase().delete(applications).where(eq(applications.id, id)).returning({ jobTitle: applications.jobTitle, company: applications.company }))[0]
}
