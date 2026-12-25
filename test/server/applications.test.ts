import { Socket } from 'node:net'
import { asc, eq, sql } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId } from '../../server/database/boardData'
import { applicationEvents, applications } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { ApplicationList } from '../../shared/admin/applicationRows'
import type { Browser } from './areaRequests'
import { area, openBrowser, useAreaDatabase } from './signedIn'

const JOB = { jobTitle: 'Chef de projet IT', company: 'Entreprise A' }

useAreaDatabase()

let browser: Browser
beforeEach(async () => {
  await area.test.database.execute(sql`truncate applications cascade`)
  browser = await openBrowser()
})
afterEach(() => vi.restoreAllMocks())

/**
 * Sends the quick add.
 * @param body What it holds.
 * @returns The answer.
 */
const create = async (body: unknown) => browser.call((await import('../../server/api/admin/applications/index.post')).default, { body })

/**
 * Opens an application.
 * @param id Its id.
 * @returns The answer.
 */
const open = async (id: string) => browser.call((await import('../../server/api/admin/applications/[id].get')).default, { method: 'GET', params: { id } })

/**
 * Reads the list through its route.
 * @param query The query of the address.
 * @returns The answer.
 */
async function list(query: Record<string, string> = {}) {
  const answer = await browser.call((await import('../../server/api/admin/applications/index.get')).default, { method: 'GET', query })
  return { ...answer, body: answer.body as unknown as ApplicationList }
}

/**
 * Reads the trail of an application, oldest first.
 * @param id The application.
 * @returns The type and the status of each step.
 */
const trail = (id: string) => area.test.database.select({ type: applicationEvents.type, status: applicationEvents.status })
  .from(applicationEvents).where(eq(applicationEvents.applicationId, id)).orderBy(asc(applicationEvents.createdAt))

describe('a new application', () => {
  it('needs a job title and a company only, and starts “to prepare”', async () => {
    const { status, body } = await create(JOB)
    expect(status).toBe(200)
    expect((await open(body.id as string)).body).toMatchObject({ ...JOB, status: 'to-prepare', kind: 'offer', offerUrl: null })
    expect(await trail(body.id as string)).toEqual([{ type: 'created', status: null }])
    expect((await list()).body).toMatchObject({ rows: [{ ...JOB, status: 'to-prepare', followUps: 0, contact: null }], next: null, counts: { 'to-prepare': 1, 'sent': 0 } })
  })

  it.each([
    ['no company', { jobTitle: 'Chef de projet' }],
    ['an empty job title', { ...JOB, jobTitle: '  ' }],
    ['an unknown field', { ...JOB, status: 'closed' }],
    ['a job title over its bound', { ...JOB, jobTitle: 'x'.repeat(121) }],
    ['a character the database refuses', { ...JOB, place: 'Nantes\0' }],
    ...['javascript:alert(1)', 'file:///etc/passwd', 'data:text/html,x', '//entreprise-a.example', ' javascript:alert(1)', `https://a.example/${'x'.repeat(490)}`]
      .map(offerUrl => [`the address ${offerUrl.slice(0, 30)}`, { ...JOB, offerUrl }] as const),
  ])('is refused with %s', async (_name, body) => {
    expect((await create(body)).status).toBe(400)
    expect(await area.test.database.$count(applications)).toBe(0)
  })

  it('makes the server call nothing, nor does its opening', async () => {
    const targets: unknown[] = []
    const connect = Socket.prototype.connect
    vi.spyOn(Socket.prototype, 'connect').mockImplementation(function (this: Socket, ...options: unknown[]) {
      targets.push(JSON.stringify(options))
      return (connect as (...options: unknown[]) => Socket).apply(this, options)
    })
    const fetched = vi.spyOn(globalThis, 'fetch')
    const { body } = await create({ ...JOB, offerUrl: 'https://entreprise-a.example/offre', offerSource: 'Sur son site' })
    expect((await open(body.id as string)).body.offerUrl).toBe('https://entreprise-a.example/offre')
    expect(fetched).not.toHaveBeenCalled()
    expect(targets.filter(target => String(target).includes('entreprise-a'))).toEqual([])
  })

  it('answers 404 for an application that does not exist', async () => {
    expect((await open(applicationId(99))).status).toBe(404)
    expect((await open('not-an-id')).status).toBe(404)
  })
})

describe('the list', () => {
  beforeEach(async () => {
    await seedDatabase(area.test.url)
    browser = await openBrowser()
  })

  it('shows the applications of the board, the nearest next action first and the closed ones last', async () => {
    const { rows, counts } = (await list()).body
    expect(counts).toEqual({ 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 4 })
    expect(rows).toHaveLength(14)
    expect(rows.slice(0, 4).map(({ company }) => company)).toEqual(['Entreprise A', 'Entreprise B', 'Cabinet C', 'Agence E'])
    expect(rows.slice(-4).every(({ status }) => status === 'closed')).toBe(true)
    expect(rows[2]).toMatchObject({ jobTitle: 'Chef de projet applicatif', contact: 'Alex Dubois', followUps: 1, sentVia: 'site-mail', nextAction: 'Dernière relance' })
    expect(rows.find(({ company }) => company === 'Entreprise G')).toMatchObject({ contact: null, outcome: 'no-answer' })
    expect(rows[0]).not.toHaveProperty('createdAt')
  })

  it('filters by status and searches the job and the company, with letters that are not patterns', async () => {
    expect((await list({ status: 'closed' })).body.rows).toHaveLength(4)
    const found = (await list({ search: 'cabinet' })).body
    expect(found.rows.map(({ company }) => company)).toEqual(['Cabinet C'])
    expect(found.counts).toMatchObject({ sent: 1, closed: 0 })
    expect((await list({ search: 'NUXT' })).body.rows).toHaveLength(1)
    expect((await list({ search: '%' })).body.rows).toEqual([])
    expect((await list({ search: 'entreprise z', status: 'interview' })).body).toMatchObject({ rows: [], next: null, counts: { interview: 0 } })
    expect((await list({ status: 'lost' })).status).toBe(400)
  })

  it('gives every application once, a page at a time', async () => {
    const created = Array.from({ length: 40 }, (_unused, index) => ({
      jobTitle: `Poste ${index}`, company: 'Entreprise Z', nextActionAt: index % 3 ? null : new Date(2027, 0, 1 + index % 7),
      // Several created within the same millisecond, as an import would do.
      createdAt: sql`timestamptz '2026-12-22 10:00:00.0001+01' + ${Math.floor(index / 5)} * interval '100 microseconds'`,
    }))
    await area.test.database.insert(applications).values(created as never)
    const seen: string[] = []
    let after: string | null = null
    do {
      const { rows, next }: ApplicationList = (await list(after ? { after } : {})).body
      seen.push(...rows.map(({ id }) => id))
      after = next
    } while (after)
    expect(seen).toHaveLength(54)
    expect(new Set(seen).size).toBe(54)
    for (const cursor of ['x', Buffer.from('[true]').toString('base64url')]) expect((await list({ after: cursor })).status).toBe(400)
  })

  it('takes one query', async () => {
    const { useDatabase } = await import('../../server/utils/database')
    const { listApplications } = await import('../../server/repositories/applications')
    const query = vi.spyOn(useDatabase().$client, 'query')
    await listApplications({ search: 'entreprise', status: 'sent' })
    expect(query).toHaveBeenCalledTimes(1)
  })
})

describe('the status', () => {
  it('goes any way, each change with its event', async () => {
    const { setStatus, createApplication, getApplication } = await import('../../server/repositories/applications')
    const { id } = await createApplication(JOB as never)
    expect(await setStatus(id, { status: 'sent' })).toMatchObject({ status: 'sent', sentAt: expect.any(Date) })
    await setStatus(id, { status: 'answered' })
    expect(await setStatus(id, { status: 'closed', outcome: 'refused' })).toMatchObject({ status: 'closed', outcome: 'refused' })
    expect(await setStatus(id, { status: 'sent' })).toMatchObject({ status: 'sent', outcome: null })
    expect((await trail(id)).map(({ type, status }) => `${type} ${status}`))
      .toEqual(['created null', 'sent sent', 'answered answered', 'closed closed', 'status-changed sent'])
    // Closed without an outcome: the database refuses it, and no event stays behind.
    await expect(setStatus(id, { status: 'closed' })).rejects.toThrow()
    expect(await trail(id)).toHaveLength(5)
    expect((await getApplication(id))?.status).toBe('sent')
    expect(await setStatus(applicationId(99), { status: 'sent' })).toBeUndefined()
  })
})

describe('the other changes', () => {
  it('update the fields given, add a step, and delete everything with the application', async () => {
    const { addEvent, createApplication, deleteApplication, updateApplication } = await import('../../server/repositories/applications')
    const { id } = await createApplication({ ...JOB, notes: 'À garder' } as never)
    expect(await updateApplication(id, { place: 'Nantes' })).toMatchObject({ place: 'Nantes', notes: 'À garder', company: 'Entreprise A' })
    expect(await updateApplication(applicationId(99), {})).toBeUndefined()
    expect(await addEvent(id, { type: 'follow-up' })).toBe(true)
    expect(await addEvent(applicationId(99), { type: 'follow-up' })).toBe(false)
    expect(await deleteApplication(id)).toEqual(JOB)
    expect(await area.test.database.$count(applicationEvents)).toBe(0)
    expect(await deleteApplication(id)).toBeUndefined()
  })
})
