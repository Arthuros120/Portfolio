import { ne } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId, BOARD_NOW, contactId } from '../../server/database/boardData'
import { applicationEvents, applications, auditLog, contacts, suppressions } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { Dashboard } from '../../shared/admin/dashboard'
import { retentionEnd } from '../../shared/admin/retention'
import { area, openBrowser, useAreaDatabase } from './signedIn'

useAreaDatabase()

beforeEach(() => seedDatabase(area.test.url))

/**
 * Builds the dashboard at a moment.
 * @param now The moment; the day of the boards by default.
 * @returns The dashboard.
 */
async function dashboardAt(now = BOARD_NOW): Promise<Omit<Dashboard, 'cvs'>> {
  const { buildDashboard } = await import('../../server/utils/dashboard')
  return buildDashboard(now)
}

describe('the dashboard', () => {
  it('shows what its board shows', async () => {
    const { followUps, answers, counts, mailsToday, leaving } = await dashboardAt()
    expect(counts).toEqual({ 'to-prepare': 3, 'sent': 5, 'answered': 1, 'interview': 1, 'offer': 0, 'closed': 4 })
    expect(followUps.total).toBe(3)
    expect(followUps.rows.map(({ company, contact, followUps, isClosing }) => [company, contact, followUps, isClosing])).toEqual([
      ['Entreprise A', 'Camille Martin', 0, false], ['Entreprise B', 'Sacha Bernard', 0, false], ['Cabinet C', 'Alex Dubois', 1, false],
    ])
    expect(new Date(followUps.rows[2]!.since)).toEqual(new Date('2026-12-13T08:00:00Z'))
    expect(answers).toMatchObject({ total: 2, rows: [
      { company: 'Entreprise D', nextAction: 'Proposer un créneau', step: { type: 'answered' } },
      { company: 'Agence E', step: { type: 'interview', format: 'video', contact: 'Dominique Leroy' } },
    ] })
    expect(new Date(answers.rows[1]!.step!.date)).toEqual(new Date('2027-01-06T09:00:00Z'))
    expect(mailsToday).toBe(2)
    expect(leaving).toEqual({ contacts: [], moreContacts: 0, applications: 0, letters: 0 })
  })

  it('proposes to close after the second follow-up', async () => {
    await area.test.database.insert(applicationEvents).values({ applicationId: applicationId(3), type: 'follow-up', happensAt: new Date('2026-12-20T09:00:00Z') })
    expect((await dashboardAt(new Date('2026-12-26T09:00:00Z'))).followUps.rows.map(({ company }) => company)).not.toContain('Cabinet C')
    expect((await dashboardAt(new Date('2026-12-27T09:00:00Z'))).followUps.rows).toContainEqual(expect.objectContaining({ company: 'Cabinet C', followUps: 2, isClosing: true }))
  })

  it('shows the interview to come before an older one, even on an application still marked as sent', async () => {
    await area.test.database.insert(applicationEvents).values([
      { applicationId: applicationId(2), type: 'interview', happensAt: new Date('2026-12-18T09:00:00Z') },
      { applicationId: applicationId(2), type: 'interview', happensAt: new Date('2026-12-30T09:00:00Z') },
      { applicationId: applicationId(2), type: 'interview', happensAt: new Date('2026-12-28T09:00:00Z') },
    ])
    const { rows } = (await dashboardAt()).answers
    expect(rows.map(({ company }) => company)).toEqual(['Entreprise D', 'Entreprise B', 'Agence E'])
    expect(new Date(rows[1]!.step!.date)).toEqual(new Date('2026-12-28T09:00:00Z'))
    // Once they are over, an application that is only sent waits for its follow-up again, not for an interview.
    expect((await dashboardAt(new Date('2026-12-31T09:00:00Z'))).answers.rows.map(({ company }) => company)).not.toContain('Entreprise B')
  })

  it('names who is deleted before the end of the month, and counts the objections', async () => {
    await area.test.database.insert(suppressions).values({ emailHash: 'a'.repeat(64) })
    // The first contact was last written to on 2026-12-08.
    const names = (await dashboardAt(new Date('2029-11-30T12:00:00Z'))).leaving.contacts.map(({ id }) => id)
    expect(names).not.toContain(contactId(1))
    const { leaving, objections } = await dashboardAt(new Date('2029-12-01T12:00:00Z'))
    expect(leaving.contacts).toContainEqual({ id: contactId(1), name: 'Camille Martin' })
    expect(leaving.applications).toBeGreaterThan(0)
    expect(leaving.letters).toBeGreaterThan(0)
    // One more than in the seed.
    expect(objections).toBe(2)
  })

  it('names ten people at most, and counts the others', async () => {
    const { contacts: named, moreContacts } = (await dashboardAt(new Date('2040-01-01T12:00:00Z'))).leaving
    expect(named).toHaveLength(10)
    expect(moreContacts).toBe(await area.test.database.$count(contacts) - 10)
  })

  it('counts three years as the sheet of the contact does, leap days included', async () => {
    const { database } = area.test
    await database.delete(contacts).where(ne(contacts.id, contactId(1)))
    for (const [since, asked, monthEnd, isLeaving] of [
      ['2025-02-28T23:30:00Z', '2028-02-10T12:00:00Z', '2028-02-29T23:00:00Z', true],
      ['2025-02-28T23:30:00Z', '2028-01-31T12:00:00Z', '2028-01-31T23:00:00Z', false],
      ['2024-02-29T22:30:00Z', '2027-02-10T12:00:00Z', '2027-02-28T23:00:00Z', true],
      ['2024-02-29T23:30:00Z', '2027-02-10T12:00:00Z', '2027-02-28T23:00:00Z', false],
    ] as const) {
      await database.update(contacts).set({ lastContactAt: new Date(since) })
      expect((await dashboardAt(new Date(asked))).leaving.contacts, `${since}, asked ${asked}`).toHaveLength(isLeaving ? 1 : 0)
      expect(retentionEnd(new Date(since)) < new Date(monthEnd)).toBe(isLeaving)
    }
  })

  it('warns when the purge did not run for two days', async () => {
    const { database } = area.test
    const [day, hour] = [86_400_000, 3_600_000]
    // Just switched on, the timer has not had the time to run: the first entry of the log counts.
    const [first] = await database.select().from(auditLog).orderBy(auditLog.createdAt).limit(1)
    expect((await dashboardAt(new Date(first!.createdAt.getTime() + day))).isPurgeLate).toBe(false)
    expect((await dashboardAt(new Date(first!.createdAt.getTime() + 3 * day))).isPurgeLate).toBe(true)
    const now = new Date()
    await database.insert(auditLog).values({ action: 'data.purged', result: 'ok', createdAt: now })
    expect((await dashboardAt(new Date(now.getTime() + 2 * day - hour))).isPurgeLate).toBe(false)
    expect((await dashboardAt(new Date(now.getTime() + 2 * day + hour))).isPurgeLate).toBe(true)
  })

  it('is empty on the first day', async () => {
    await area.test.database.delete(applications)
    await area.test.database.delete(contacts)
    await area.test.database.delete(suppressions)
    // The log of the seed is older than two days, and cannot be emptied.
    await area.test.database.insert(auditLog).values({ action: 'data.purged', result: 'ok', createdAt: BOARD_NOW })
    expect(await dashboardAt()).toEqual({
      followUps: { total: 0, rows: [] }, answers: { total: 0, rows: [] }, mailsToday: 0, objections: 0, leaving: { contacts: [], moreContacts: 0, applications: 0, letters: 0 }, isPurgeLate: false,
      counts: { 'to-prepare': 0, 'sent': 0, 'answered': 0, 'interview': 0, 'offer': 0, 'closed': 0 },
    })
  })

  it('takes one query, and under 200 ms with 500 applications', async () => {
    const { database } = area.test
    await database.insert(applications).values(Array.from({ length: 500 }, (_unused, index) => ({
      id: applicationId(1000 + index), jobTitle: 'Poste', company: 'Entreprise Z', status: index % 2 ? 'answered' as const : 'sent' as const, sentAt: new Date('2026-12-01T09:00:00Z'),
    })))
    await database.insert(applicationEvents).values(Array.from({ length: 2000 }, (_unused, index) => ({
      applicationId: applicationId(1000 + index % 500), type: index % 2 ? 'answered' as const : 'follow-up' as const, happensAt: new Date('2026-12-02T09:00:00Z'),
    })))
    const { useDatabase } = await import('../../server/utils/database')
    await dashboardAt()
    const query = vi.spyOn(useDatabase().$client, 'query')
    const start = performance.now()
    const { followUps, answers } = await dashboardAt()
    expect(performance.now() - start).toBeLessThan(200)
    expect(query).toHaveBeenCalledTimes(1)
    query.mockRestore()
    expect(followUps.total).toBe(253)
    expect(followUps.rows).toHaveLength(10)
    expect(answers.total).toBe(252)
  })

  it('answers who is signed in, and says when the CVs were printed', async () => {
    const getItem = vi.fn().mockResolvedValueOnce({ builtOn: '2026-12-21', files: Array.from({ length: 8 }) }).mockResolvedValue(null)
    vi.stubGlobal('useStorage', () => ({ getItem }))
    const answer = await (await openBrowser()).call((await import('../../server/api/admin/dashboard.get')).default as never)
    expect(answer.status).toBe(200)
    expect(answer.body).toHaveProperty('followUps.total')
    expect(answer.body.cvs).toEqual({ builtOn: '2026-12-21', files: 8 })
    const { countCvs } = await import('../../server/utils/printedCvs')
    expect(await countCvs()).toEqual({ builtOn: null, files: 0 })
    vi.unstubAllGlobals()
  })
})
