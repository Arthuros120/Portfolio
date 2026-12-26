import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId, contactId } from '../../server/database/boardData'
import { applicationEvents, applications, auditLog, letters, mails, sessions } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { ApplicationSheet } from '../../shared/admin/applicationRows'
import { APPLICATION_STATUSES } from '../../shared/admin/vocabulary'
import type { Browser } from './areaRequests'
import { area, openBrowser, useAreaDatabase } from './signedIn'

useAreaDatabase()

let browser: Browser
const id = applicationId(1)
beforeEach(async () => {
  await seedDatabase(area.test.url)
  browser = await openBrowser()
})

/**
 * Reads the sheet of an application.
 * @param target Its id.
 * @returns The answer.
 */
async function open(target = id) {
  const answer = await browser.call((await import('../../server/api/admin/applications/[id].get')).default, { method: 'GET', params: { id: target } })
  // As the browser receives it.
  return { ...answer, body: JSON.parse(JSON.stringify(answer.body)) as ApplicationSheet }
}

/** The routes that change an application. */
const CHANGES = {
  status: () => import('../../server/api/admin/applications/[id]/status.post'),
  events: () => import('../../server/api/admin/applications/[id]/events.post'),
  undo: () => import('../../server/api/admin/applications/[id]/status/undo.post'),
  patch: () => import('../../server/api/admin/applications/[id].patch'),
}

/**
 * Sends a change.
 * @param change Its route.
 * @param body What it holds.
 * @param target The application.
 * @returns The answer.
 */
const send = async (change: keyof typeof CHANGES, body: unknown, target = id) =>
  browser.call((await CHANGES[change]()).default, { method: change === 'patch' ? 'PATCH' : 'POST', params: { id: target }, body })

describe('the sheet', () => {
  it('holds the people, the trail newest first and the letter', async () => {
    const { body } = await open()
    expect(body.people).toEqual([{ id: contactId(1), name: 'Camille Martin', role: 'Responsable recrutement', isMain: true }])
    expect(body.steps.map(({ type, contact, isByMail }) => [type, contact, isByMail])).toEqual([['sent', 'Camille Martin', true], ['created', null, false]])
    expect(body.letter).toMatchObject({ state: 'draft', style: 'site' })
    expect((await open(applicationId(6))).body).toMatchObject({ letter: null, cvFile: null })
    expect((await open(applicationId(99))).status).toBe(404)
  })
})

describe('“Marquer…”', () => {
  it('sets every status, forwards and back, each with its event', async () => {
    const target = applicationId(6)
    for (const status of [...APPLICATION_STATUSES, ...APPLICATION_STATUSES.toReversed()]) {
      expect((await send('status', { status, ...(status === 'closed' && { outcome: 'refused' }) }, target)).status).toBe(200)
      const { body } = await open(target)
      expect(body).toMatchObject({ status, outcome: status === 'closed' ? 'refused' : null })
      expect(body.steps.some(step => step.status === status)).toBe(true)
    }
    expect((await open(target)).body.steps).toHaveLength(1 + 12)
  })

  it('records how it left the first time only', async () => {
    const target = applicationId(6)
    const left = { sentVia: 'form', sentAt: '2026-12-18T23:00:00.000Z', cvFile: 'ats-full-fr' }
    await send('status', { status: 'sent', ...left, nextAction: 'Relancer', nextActionAt: '2026-12-25T23:00:00.000Z' }, target)
    expect((await open(target)).body).toMatchObject({ ...left, status: 'sent', nextAction: 'Relancer', nextActionAt: '2026-12-25T23:00:00.000Z' })
    await send('status', { status: 'sent', sentVia: 'linkedin', sentAt: '2027-01-01T00:00:00.000Z' }, target)
    const { body } = await open(target)
    expect(body).toMatchObject(left)
    expect(body.steps.find(({ type }) => type === 'sent')?.happensAt).toBe(left.sentAt)
  })

  it.each([
    ['closed without its outcome', { status: 'closed' }],
    ['an outcome without closing', { status: 'sent', outcome: 'refused' }],
    ['an unknown status', { status: 'lost' }],
    ['a CV that does not exist', { status: 'sent', cvFile: '../secret' }],
  ])('refuses %s', async (_name, body) => {
    expect((await send('status', body)).status).toBe(400)
    expect((await open()).body.steps).toHaveLength(2)
  })
})

describe('“Annuler”', () => {
  it('takes a change of status back, with its event and what the application held', async () => {
    const target = applicationId(6)
    const before = (await open(target)).body
    const left = { sentVia: 'form', sentAt: '2026-12-18T23:00:00.000Z', cvFile: 'ats-full-fr' }
    const { body } = await send('status', { status: 'sent', ...left, nextAction: 'Relancer', nextActionAt: '2026-12-25T23:00:00.000Z' }, target)
    const { undo } = JSON.parse(JSON.stringify(body)) as { undo: Record<string, unknown> }
    expect(undo).toMatchObject({ status: before.status, outcome: null, nextAction: before.nextAction, nextActionAt: before.nextActionAt })
    expect((await send('undo', undo, target)).status).toBe(200)
    const { status, sentAt, sentVia, cvFile, nextAction, nextActionAt, steps } = (await open(target)).body
    expect({ status, sentAt, sentVia, cvFile, nextAction, nextActionAt }).toEqual({ status: before.status, sentAt: null, sentVia: null, cvFile: null, nextAction: before.nextAction, nextActionAt: before.nextActionAt })
    expect(steps).toHaveLength(before.steps.length)
    // Once only.
    expect((await send('undo', undo, target)).status).toBe(409)
  })

  it('takes back the last step only, a change of status, and of this application', async () => {
    const target = applicationId(6)
    const first = JSON.parse(JSON.stringify((await send('status', { status: 'answered' }, target)).body)) as { undo: Record<string, unknown> }
    expect((await send('undo', first.undo)).status).toBe(409)
    await send('events', { type: 'interview', status: 'interview', happensAt: '2026-12-28T09:00:00.000Z' }, target)
    expect((await send('undo', first.undo, target)).status).toBe(409)
    expect((await open(target)).body.status).toBe('interview')
    for (const wrong of [{ ...first.undo, eventId: 'any' }, { ...first.undo, status: 'closed' }, { ...first.undo, more: true }, { eventId: first.undo.eventId }])
      expect((await send('undo', wrong, target)).status).toBe(400)
    expect((await send('undo', first.undo, applicationId(99))).status).toBe(409)
  })

  it('is over after ten minutes', async () => {
    const target = applicationId(6)
    const { undo } = JSON.parse(JSON.stringify((await send('status', { status: 'answered' }, target)).body)) as { undo: Record<string, unknown> }
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 11 * 60 * 1000)
    expect((await send('undo', undo, target)).status).toBe(409)
    vi.restoreAllMocks()
    expect((await send('undo', undo, target)).status).toBe(200)
  })
})

describe('a step he adds', () => {
  it('is an interview, with its next action, and the status only when he says so', async () => {
    const interview = { type: 'interview', happensAt: '2027-01-06T09:00:00.000Z', interviewFormat: 'video', contactId: contactId(1), note: 'Préparer deux questions.' }
    await send('events', { ...interview, nextAction: 'Visio', nextActionAt: interview.happensAt })
    expect((await open()).body).toMatchObject({ status: 'sent', nextAction: 'Visio', steps: [{ type: 'interview', interviewFormat: 'video', contact: 'Camille Martin', note: interview.note }, {}, {}] })
    // Somebody of another application cannot be named here: nothing changes.
    expect((await send('events', { ...interview, happensAt: '2027-02-01T09:00:00.000Z', contactId: contactId(2), status: 'interview' })).status).toBe(404)
    expect((await open()).body.steps).toHaveLength(3)
    await send('events', { ...interview, happensAt: '2027-02-01T09:00:00.000Z', status: 'interview' })
    expect((await open()).body).toMatchObject({ status: 'interview', nextAction: 'Visio', steps: [{ status: 'interview' }, {}, {}, {}] })
  })

  it('is nothing the site records by itself', async () => {
    for (const type of ['created', 'sent', 'letter-exported']) expect((await send('events', { type })).status).toBe(400)
    expect((await send('events', { type: 'follow-up' }, applicationId(99))).status).toBe(404)
  })
})

describe('the fields', () => {
  it('change one by one, and refuse what the list refuses', async () => {
    expect((await send('patch', { notes: 'Rappeler en janvier.' })).status).toBe(200)
    expect((await open()).body).toMatchObject({ notes: 'Rappeler en janvier.', jobTitle: 'Chef de projet IT', sentVia: 'site-mail' })
    for (const body of [{ jobTitle: '' }, { offerUrl: 'javascript:alert(1)' }, { status: 'closed' }, { id: applicationId(2) }, { offerText: 'x'.repeat(20_001) }]) expect((await send('patch', body)).status).toBe(400)
    expect((await send('patch', { place: 'Nantes' }, applicationId(99))).status).toBe(404)
  })
})

describe('the deletion', () => {
  /**
   * Deletes the application.
   * @returns The answer.
   */
  const remove = async () => browser.call((await import('../../server/api/admin/applications/[id].delete')).default, { method: 'DELETE', params: { id } })

  it('asks for a recent check of the passkey, takes everything and is written down', async () => {
    const { database } = area.test
    await database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * 60_000) })
    expect((await remove()).status).toBe(403)
    expect((await open()).status).toBe(200)

    await database.update(sessions).set({ freshAt: new Date() })
    expect((await remove()).status).toBe(200)
    for (const table of [applicationEvents, mails, letters]) expect(await database.$count(table, eq(table.applicationId, id))).toBe(0)
    expect(await database.$count(applications)).toBe(13)
    expect(await database.select({ target: auditLog.target }).from(auditLog).where(eq(auditLog.action, 'application.deleted'))).toEqual([{ target: 'Chef de projet IT, Entreprise A' }])
    expect((await remove()).status).toBe(404)
  })
})
