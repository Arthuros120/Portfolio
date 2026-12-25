import { count, eq, sql } from 'drizzle-orm'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId, contactId } from '../../server/database/boardData'
import { applyMigrations } from '../../server/database/migrate'
import * as schema from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

let test: TestDatabase

beforeAll(async () => {
  test = await createTestDatabase()
  await applyMigrations(test.url)
})
beforeEach(() => seedDatabase(test.url))
afterAll(() => test?.remove())

/**
 * The name of the constraint that refuses a query, or the message of the trigger that does.
 * @param query The query, expected to fail.
 * @returns The constraint, the column left empty, or the message.
 */
async function refusal(query: PromiseLike<unknown>): Promise<string | undefined> {
  try {
    await query
  }
  catch (error) {
    const { constraint, column, message } = (error as { cause: { constraint?: string, column?: string, message: string } }).cause
    return constraint ?? column ?? message
  }
  return undefined
}

/**
 * Counts the rows of a table that belong to an application.
 * @param table The table.
 * @param id The application.
 * @returns The number of rows.
 */
async function rowsOf(table: typeof schema.mails | typeof schema.letters | typeof schema.applicationEvents | typeof schema.applicationContacts, id: string) {
  const [row] = await test.database.select({ total: count() }).from(table).where(eq(table.applicationId, id))
  return row!.total
}

describe('migrations', () => {
  it('do nothing the second time', async () => {
    /**
     * Reads the migrations applied.
     * @returns The result of the query.
     */
    const applied = () => test.database.execute(sql`select * from migrations`)
    const before = (await applied()).rows
    expect(before.length).toBeGreaterThan(0)
    await applyMigrations(test.url)
    expect((await applied()).rows).toEqual(before)
  })
})

describe('what the database refuses', () => {
  it('a mail or a letter without an application', async () => {
    const [mail] = await test.database.select().from(schema.mails).limit(1)
    const [letter] = await test.database.select().from(schema.letters).limit(1)
    const noApplication = { id: undefined, applicationId: null as unknown as string }
    expect(await refusal(test.database.insert(schema.mails).values({ ...mail!, ...noApplication }))).toBe('application_id')
    expect(await refusal(test.database.insert(schema.letters).values({ ...letter!, ...noApplication }))).toBe('application_id')
    const unknown = { id: undefined, applicationId: applicationId(99) }
    expect(await refusal(test.database.insert(schema.mails).values({ ...mail!, ...unknown }))).toBe('mails_application_id_applications_id_fk')
    expect(await refusal(test.database.insert(schema.letters).values({ ...letter!, ...unknown }))).toBe('letters_application_id_applications_id_fk')
  })

  it('a second letter or a second main contact for an application', async () => {
    const [letter] = await test.database.select().from(schema.letters).limit(1)
    expect(await refusal(test.database.insert(schema.letters).values({ ...letter!, id: undefined }))).toBe('letters_application_id_unique')
    expect(await refusal(test.database.insert(schema.applicationContacts).values({ applicationId: applicationId(1), contactId: contactId(2), isMain: true })))
      .toBe('application_contacts_one_main_index')
  })

  it('an unknown status, an outcome that does not fit it, an offer address that is not of the web', async () => {
    /**
     * Tries a change on the first application.
     * @param values The columns to change.
     * @returns What refused it, if anything did.
     */
    const change = (values: Partial<typeof schema.applications.$inferInsert>) =>
      refusal(test.database.update(schema.applications).set(values).where(eq(schema.applications.id, applicationId(1))))
    expect(await change({ status: 'lost' as 'sent' })).toBe('applications_status')
    expect(await change({ status: 'closed' })).toBe('applications_outcome_when_closed')
    expect(await change({ outcome: 'refused' })).toBe('applications_outcome_when_closed')
    expect(await change({ offerUrl: 'javascript:alert(1)' })).toBe('applications_offer_url_scheme')
    expect(await change({ offerText: 'x'.repeat(20_001) })).toBe('applications_offer_text_length')
    expect(await change({ status: 'closed', outcome: 'refused' })).toBeUndefined()
  })

  it('an address already known, and an address without its source', async () => {
    const [contact] = await test.database.select().from(schema.contacts).limit(1)
    expect(await refusal(test.database.insert(schema.contacts).values({ ...contact!, id: undefined }))).toBe('contacts_email_index')
    expect(await refusal(test.database.insert(schema.contacts).values({ ...contact!, id: undefined, email: 'Someone@else.example' }))).toBe('contacts_email_lower_case')
    expect(await refusal(test.database.insert(schema.contacts).values({ ...contact!, id: undefined, email: 'someone@else.example', source: ' ' }))).toBe('contacts_source_given')
  })
})

describe('deletions', () => {
  it('of a contact: its mails and letters go, the application stays, its trail keeps the dates without the texts', async () => {
    const [interviewed, person] = [applicationId(5), contactId(5)]
    const before = await rowsOf(schema.applicationEvents, interviewed)
    await test.database.delete(schema.contacts).where(eq(schema.contacts.id, person))
    expect(await rowsOf(schema.mails, interviewed)).toBe(0)
    expect(await rowsOf(schema.letters, interviewed)).toBe(0)
    expect(await rowsOf(schema.applicationContacts, interviewed)).toBe(0)
    const events = await test.database.select().from(schema.applicationEvents).where(eq(schema.applicationEvents.applicationId, interviewed))
    expect(events).toHaveLength(before)
    expect(events.filter(event => event.note || event.contactId)).toEqual([])
    expect(await test.database.$count(schema.applications, eq(schema.applications.id, interviewed))).toBe(1)
  })

  it('of a contact: the notes of the others stay', async () => {
    await test.database.delete(schema.contacts).where(eq(schema.contacts.id, contactId(1)))
    const [event] = await test.database.select().from(schema.applicationEvents).where(eq(schema.applicationEvents.type, 'interview'))
    expect(event!.note).toBe('Avec Dominique Leroy.')
  })

  it('of an application: its trail, its mails and its letter go, the people stay', async () => {
    const people = await test.database.$count(schema.contacts)
    await test.database.delete(schema.applications).where(eq(schema.applications.id, applicationId(1)))
    for (const table of [schema.mails, schema.letters, schema.applicationEvents, schema.applicationContacts]) {
      expect(await rowsOf(table, applicationId(1))).toBe(0)
    }
    expect(await test.database.$count(schema.contacts)).toBe(people)
  })

  it('of a passkey: the sessions it opened end', async () => {
    await test.database.delete(schema.passkeys).where(eq(schema.passkeys.label, 'iPhone d’Arthur'))
    expect((await test.database.select().from(schema.sessions)).map(session => session.browser)).toEqual(['Safari sur Mac'])
  })
})

describe('audit log', () => {
  it('cannot be changed nor emptied', async () => {
    expect(await refusal(test.database.update(schema.auditLog).set({ result: 'ok' }))).toBe('audit_log is append-only')
    expect(await refusal(test.database.execute(sql`truncate audit_log`))).toBe('audit_log is append-only')
  })

  it('loses its entries after twelve months only', async () => {
    const old = new Date()
    old.setMonth(old.getMonth() - 13)
    await test.database.insert(schema.auditLog).values([{ action: 'old', result: 'ok', createdAt: old }, { action: 'recent', result: 'ok' }])
    expect(await refusal(test.database.delete(schema.auditLog).where(eq(schema.auditLog.action, 'recent')))).toBe('audit_log is append-only')
    expect(await refusal(test.database.delete(schema.auditLog).where(eq(schema.auditLog.action, 'old')))).toBeUndefined()
  })
})

describe('seed', () => {
  it('gives the counts of the boards', async () => {
    const byStatus = await test.database.select({ status: schema.applications.status, total: count() }).from(schema.applications).groupBy(schema.applications.status)
    expect(Object.fromEntries(byStatus.map(({ status, total }) => [status, total]))).toEqual({ 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'closed': 4 })
    expect(await test.database.$count(schema.contacts)).toBe(17)
    expect(await test.database.$count(schema.letterBlocks)).toBe(8)
  })

  it('refuses production and any other machine', async () => {
    await expect(seedDatabase('postgres://user@database.example/portfolio')).rejects.toThrow('on this machine')
    vi.stubEnv('NODE_ENV', 'production')
    await expect(seedDatabase(test.url)).rejects.toThrow('production')
    vi.unstubAllEnvs()
  })
})
