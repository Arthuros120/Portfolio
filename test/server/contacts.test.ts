import { eq, sql } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId, contactId } from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, auditLog, contacts, letters, mails, sessions, suppressions } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { ContactExport, ContactList, ContactSheet } from '../../shared/admin/contactRows'
import type { Browser } from './areaRequests'
import { area, openBrowser, useAreaDatabase } from './signedIn'

const PERSON = { firstName: 'Élise', lastName: 'Morel', email: 'Elise.Morel@Entreprise-Z.example', company: 'Entreprise Z', source: 'Son site, page « Recrutement »' }

useAreaDatabase()

let browser: Browser
beforeEach(async () => {
  await seedDatabase(area.test.url)
  browser = await openBrowser()
})

/** The routes of the contacts, and those that put them on an application. */
const ROUTES = {
  list: ['GET', () => import('../../server/api/admin/contacts/index.get')],
  create: ['POST', () => import('../../server/api/admin/contacts/index.post')],
  open: ['GET', () => import('../../server/api/admin/contacts/[id].get')],
  save: ['PATCH', () => import('../../server/api/admin/contacts/[id].patch')],
  remove: ['DELETE', () => import('../../server/api/admin/contacts/[id].delete')],
  export: ['GET', () => import('../../server/api/admin/contacts/[id]/export.get')],
  link: ['POST', () => import('../../server/api/admin/applications/[id]/people/index.post')],
  unlink: ['DELETE', () => import('../../server/api/admin/applications/[id]/people/[contactId].delete')],
} as const

/**
 * Calls a route.
 * @param name The route.
 * @param request What it is given.
 * @param request.params The ids of its address.
 * @param request.body What is sent.
 * @param request.query What is asked.
 * @returns The answer, its body as the browser receives it.
 */
async function call<Body = Record<string, unknown>>(name: keyof typeof ROUTES, request: { params?: Record<string, string>, body?: unknown, query?: Record<string, string> } = {}) {
  const [method, load] = ROUTES[name]
  const answer = await browser.call((await load()).default as never, { method, ...request })
  return { status: answer.status, body: JSON.parse(JSON.stringify(answer.body)) as Body }
}

describe('the book', () => {
  it('shows the status, the action and the last e-mail of each person, in the order of the names', async () => {
    const { rows, counts, next } = (await call<ContactList>('list')).body
    expect(counts).toEqual({ 'to-prepare': 4, 'sent': 8, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 3, 'none': 0 })
    expect(next).toBeNull()
    expect(rows.map(({ lastName }) => lastName).slice(0, 4)).toEqual(['Bernard', 'Blanc', 'Bonnet', 'Chevalier'])
    expect(rows.find(({ lastName }) => lastName === 'Dubois')).toEqual({
      id: contactId(3), firstName: 'Alex', lastName: 'Dubois', role: 'Consultante en recrutement', company: 'Cabinet C', status: 'sent', outcome: null,
      nextAction: 'Dernière relance', nextActionAt: '2026-12-20T08:00:00.000Z', lastMail: 'follow-up', lastMailAt: '2026-12-13T08:00:00.000Z',
    })
  })

  it('filters, searches the whole name and the company, and gives everyone once', async () => {
    expect((await call<ContactList>('list', { query: { search: 'camille mar' } })).body).toMatchObject({ rows: [{ lastName: 'Martin' }], counts: { sent: 1, closed: 0 } })
    expect((await call<ContactList>('list', { query: { status: 'interview' } })).body.rows).toHaveLength(1)
    await area.test.database.insert(contacts).values(Array.from({ length: 30 }, (_unused, index) => ({ ...PERSON, email: `person-${index}@z.example`, firstName: `Zoé ${index % 3}` })))
    const seen: string[] = []
    let after: string | null = null
    do {
      const { rows, next, counts }: ContactList = (await call<ContactList>('list', { query: after ? { after } : {} })).body
      expect(counts.none).toBe(30)
      seen.push(...rows.map(({ id }) => id))
      after = next
    } while (after)
    expect(seen).toHaveLength(47)
    expect(new Set(seen).size).toBe(47)
    expect((await call('list', { query: { after: 'x' } })).status).toBe(400)
    const { writeCursor } = await import('../../server/utils/listCursor')
    expect((await call('list', { query: { after: writeCursor(['\0', '', contactId(1)]) } })).status).toBe(400)
  })

  it('takes one query', async () => {
    const { useDatabase } = await import('../../server/utils/database')
    const { listContacts } = await import('../../server/repositories/contacts')
    const query = vi.spyOn(useDatabase().$client, 'query')
    await listContacts({ search: 'entreprise', status: 'sent' })
    expect(query).toHaveBeenCalledTimes(1)
    query.mockRestore()
  })
})

describe('a new contact', () => {
  it('keeps its address in lower case, and refuses the same one in another case', async () => {
    const { status, body } = await call('create', { body: PERSON })
    expect(status).toBe(200)
    const { body: sheet } = await call<ContactSheet>('open', { params: { id: body.id as string } })
    expect(sheet).toMatchObject({ email: 'elise.morel@entreprise-z.example', language: 'fr', applications: [], mails: [], letters: [] })
    expect(sheet).not.toHaveProperty('objectionTokenHash')
    expect((await call('create', { body: { ...PERSON, email: 'ELISE.morel@entreprise-z.example' } })).status).toBe(409)
    expect((await call('save', { params: { id: contactId(1) }, body: { email: PERSON.email } })).status).toBe(409)
    expect((await call('save', { params: { id: body.id as string }, body: { email: PERSON.email, role: 'Directrice' } })).status).toBe(200)
  })

  it.each([
    ['no source', { ...PERSON, source: ' ' }],
    ['no last name', { ...PERSON, lastName: '' }],
    ['two addresses', { ...PERSON, email: 'a@a.example, b@b.example' }],
    ['a line break in the address', { ...PERSON, email: 'a@a.example\nBcc: b@b.example' }],
    ['an unknown field', { ...PERSON, objectionTokenHash: 'x' }],
  ])('is refused with %s', async (_name, body) => {
    expect((await call('create', { body })).status).toBe(400)
  })

  it('is never somebody who objected, in any case, and the refusal does not say why', async () => {
    const { suppress, isSuppressed } = await import('../../server/utils/suppressions')
    await suppress('ELISE.MOREL@entreprise-z.example')
    await suppress(PERSON.email)
    expect(await isSuppressed(PERSON.email)).toBe(true)
    const kept = await area.test.database.select().from(suppressions)
    expect(kept).toHaveLength(2)
    expect(JSON.stringify(kept)).not.toContain('morel')
    const refusal = await call('create', { body: PERSON })
    expect(refusal.status).toBe(422)
    expect(JSON.stringify(refusal.body)).not.toMatch(/object|suppress/i)
    expect((await call('save', { params: { id: contactId(1) }, body: { email: PERSON.email } })).status).toBe(422)
  })
})

describe('the sheet', () => {
  it('holds the applications, the e-mails, the letters and the day of its deletion', async () => {
    const { body } = await call<ContactSheet>('open', { params: { id: contactId(3) } })
    expect(body.applications).toMatchObject([{ jobTitle: 'Chef de projet applicatif', status: 'sent', followUps: 1, lastFollowUpAt: '2026-12-13T08:00:00.000Z' }])
    expect(body.mails.map(({ template }) => template)).toEqual(['follow-up', 'application'])
    expect(body.deletedOn).toBe('2029-12-13T08:00:00.000Z')
    expect((await call<ContactSheet>('open', { params: { id: contactId(1) } })).body.letters).toMatchObject([{ jobTitle: 'Chef de projet IT', state: 'draft' }])
    expect((await call('open', { params: { id: contactId(99) } })).status).toBe(404)
  })
})

describe('the rights of the person', () => {
  const params = { id: contactId(1) }

  it('ask for a recent check of the passkey', async () => {
    await area.test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * 60_000) })
    expect((await call('export', { params })).status).toBe(403)
    expect((await call('remove', { params })).status).toBe(403)
  })

  it('export everything kept on them', async () => {
    const { body } = await call<ContactExport>('export', { params: { id: contactId(5) } })
    expect(body.person).toMatchObject({ firstName: 'Dominique', lastName: 'Leroy', email: 'dominique.leroy@agence-e.example', source: expect.any(String) })
    expect(body.applications).toMatchObject([{ jobTitle: 'Ingénieur logiciel', isMain: true }])
    expect(body.steps).toMatchObject([{ type: 'interview', note: 'Avec Dominique Leroy.' }])
    expect(body.mails).toMatchObject([{ subject: 'Thank you for our call', text: expect.any(String), html: expect.any(String) }])
    expect(body.letters).toMatchObject([{ recipient: ['Dominique Leroy', 'Agence E', 'Nantes'], paragraphs: Array(4).fill(expect.any(String)) }])
    expect(await area.test.database.select({ target: auditLog.target }).from(auditLog).where(eq(auditLog.action, 'contact.exported'))).toContainEqual({ target: null })
    // Every column of a table that names the person is exported, or known here to say nothing of them.
    const exported = JSON.stringify(body)
    const [mail] = await area.test.database.select().from(mails).where(eq(mails.contactId, contactId(5)))
    const [letter] = await area.test.database.select().from(letters).where(eq(letters.contactId, contactId(5)))
    for (const value of [mail!.html, mail!.text, letter!.greeting, letter!.closing, letter!.subject]) expect(exported).toContain(JSON.stringify(value).slice(1, -1))
  })

  it('delete everything of them, and leave their applications', async () => {
    const { database } = area.test
    await database.insert(applicationEvents).values({ applicationId: applicationId(1), contactId: contactId(1), type: 'interview', note: 'Avec Camille Martin.' })
    // Typed by hand, without a link to the person.
    await database.insert(applicationEvents).values({ applicationId: applicationId(1), type: 'follow-up', note: 'Laissé un message à camille  martin (camille.martin@entreprise-a.example).' })
    await database.update(applications).set({ notes: 'Camille Martin rappelle lundi.', nextAction: 'Relancer Camille Martin', offerText: 'Contact : Camille Martin' }).where(eq(applications.id, applicationId(1)))
    // An e-mail to somebody else of the same application.
    await database.insert(mails).values({ applicationId: applicationId(1), contactId: contactId(2), template: 'follow-up', language: 'fr', subject: 'Avec Camille Martin', message: 'Vu avec Camille Martin.', html: '<p>Vu avec Camille Martin.</p>', text: 'Vu avec Camille Martin.' })
    expect((await call('remove', { params })).status).toBe(200)
    const tables = (await database.execute<{ name: string }>(sql`select table_name as name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'`)).rows
    expect(tables.length).toBeGreaterThan(12)
    for (const { name } of tables) {
      const { rows } = await database.execute(sql`select line::text from ${sql.identifier(name)} as line where line::text ~* 'camille|martin|10000000-0000-4000-8000-000000000001'`)
      expect(rows, name).toEqual([])
    }
    expect(await database.$count(applications, eq(applications.id, applicationId(1)))).toBe(1)
    expect((await database.select().from(applicationEvents).where(eq(applicationEvents.applicationId, applicationId(1)))).length).toBe(4)
    expect((await database.select().from(applications).where(eq(applications.id, applicationId(1))))[0]).toMatchObject({ notes: '… rappelle lundi.', nextAction: 'Relancer …' })
    expect((await call('remove', { params })).status).toBe(404)
  })
})

describe('the people of an application', () => {
  /**
   * Reads who is on an application.
   * @param id The application.
   * @returns The people, by contact, and whether they are the main one.
   */
  const people = async (id: string) => Object.fromEntries((await area.test.database.select().from(applicationContacts).where(eq(applicationContacts.applicationId, id))).map(row => [row.contactId, row.isMain]))

  it('have one main person, who can change', async () => {
    const id = applicationId(14)
    await call('link', { params: { id }, body: { contactId: contactId(1) } })
    await call('link', { params: { id }, body: { contactId: contactId(2) } })
    expect(await people(id)).toEqual({ [contactId(1)]: true, [contactId(2)]: false })
    await call('link', { params: { id }, body: { contactId: contactId(2), isMain: true } })
    expect(await people(id)).toEqual({ [contactId(1)]: false, [contactId(2)]: true })
    // Added again: nothing is lost.
    await call('link', { params: { id }, body: { contactId: contactId(2) } })
    expect(await people(id)).toEqual({ [contactId(1)]: false, [contactId(2)]: true })
    expect((await call('unlink', { params: { id, contactId: contactId(1) } })).status).toBe(200)
    expect((await call('unlink', { params: { id, contactId: contactId(1) } })).status).toBe(404)
    expect((await call('link', { params: { id }, body: { contactId: contactId(99) } })).status).toBe(404)
  })

  it('are kept longer after an exchange noted by hand', async () => {
    const { addEvent, setStatus } = await import('../../server/repositories/applications')
    /**
     * Reads the last exchange with the person of the second application.
     * @returns The date.
     */
    const lastContact = async () => (await area.test.database.select({ at: contacts.lastContactAt }).from(contacts).where(eq(contacts.id, contactId(2))))[0]!.at
    expect(await lastContact()).toBeNull()
    await addEvent(applicationId(2), { type: 'follow-up', happensAt: new Date('2026-12-19T09:00:00Z') })
    expect(await lastContact()).toEqual(new Date('2026-12-19T09:00:00Z'))
    await addEvent(applicationId(2), { type: 'interview', happensAt: new Date('2099-01-01T09:00:00Z') })
    expect(+(await lastContact())!).toBeLessThanOrEqual(Date.now())
    // Somebody else of the application is the one he met.
    const { setPerson } = await import('../../server/repositories/applicationPeople')
    await setPerson(applicationId(2), contactId(6))
    await addEvent(applicationId(2), { type: 'interview', contactId: contactId(6), happensAt: new Date('2026-12-20T09:00:00Z') })
    expect((await area.test.database.select({ at: contacts.lastContactAt }).from(contacts).where(eq(contacts.id, contactId(6))))[0]!.at).toEqual(new Date('2026-12-20T09:00:00Z'))
    expect(await addEvent(applicationId(2), { type: 'interview', contactId: contactId(7), happensAt: new Date() })).toBe(false)
    await setStatus(applicationId(2), { status: 'answered' })
    expect(+(await lastContact())!).toBeGreaterThan(+new Date('2026-12-19T09:00:00Z'))
  })
})
