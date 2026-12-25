import { count, eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationContacts, applicationEvents, applications, auditLog, authChallenges, contacts, letters, mails, passkeys, sessions } from '../../server/database/schema'
import type { PurgeReport } from '../../server/utils/purge'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { area, openBrowser, useAreaDatabase } from './signedIn'

// The end of the retention of personal data (Spec 21, issue 243).

useAreaDatabase()

/** One day, in milliseconds. */
const DAY = 86_400_000

/** The day the purge runs, in the tests. */
const NOW = new Date()

/** Nothing deleted. */
const NOTHING: PurgeReport = { applications: 0, contacts: 0, auditEntries: 0, challenges: 0, sessions: 0 }

const SECRET = 's'.repeat(64)

/**
 * Finds the day some years or months ago.
 * @param months How many months.
 * @param days Days added; negative for an older day.
 * @returns The moment.
 */
function monthsAgo(months: number, days = 0): Date {
  const date = new Date(NOW)
  date.setUTCMonth(date.getUTCMonth() - months)
  return new Date(date.getTime() + days * DAY)
}

/**
 * Runs the purge.
 * @param now The moment.
 * @returns Its report.
 */
async function purgeAt(now = NOW): Promise<PurgeReport> {
  const { purge } = await import('../../server/utils/purge')
  return purge(now)
}

/**
 * Adds a contact.
 * @param name The first name, also in the address.
 * @param dates When it was added and last written to.
 * @returns Its id.
 */
async function addContact(name: string, dates: Partial<typeof contacts.$inferInsert>): Promise<string> {
  const [row] = await area.test.database.insert(contacts)
    .values({ firstName: name, lastName: 'Martin', email: `${name.toLowerCase()}@entreprise.example`, company: 'Entreprise A', source: 'made up', ...dates }).returning()
  return row!.id
}

/**
 * Adds an application.
 * @param values Its last change, and what the test needs.
 * @returns Its id.
 */
async function addApplication(values: Partial<typeof applications.$inferInsert>): Promise<string> {
  const [row] = await area.test.database.insert(applications).values({ jobTitle: 'Poste', company: 'Entreprise A', ...values }).returning()
  return row!.id
}

beforeEach(async () => {
  const { database } = area.test
  await database.delete(applications)
  await database.delete(contacts)
  await database.delete(sessions)
  runtimeConfig.purgeSecret = SECRET
})

describe('purge', () => {
  it('deletes a contact three years after the last exchange, with the e-mails and the letters', async () => {
    const { database } = area.test
    const gone = await addContact('Camille', { createdAt: monthsAgo(60), lastContactAt: monthsAgo(36, -1) })
    // Never written to: the day it was added counts.
    await addContact('Dominique', { createdAt: monthsAgo(36, -1) })
    const kept = [await addContact('Claude', { createdAt: monthsAgo(60), lastContactAt: monthsAgo(36, 1) }), await addContact('Sacha', { createdAt: monthsAgo(36, 1) })]
    const updatedAt = monthsAgo(12)
    const application = await addApplication({ updatedAt, notes: 'Appeler Camille Martin lundi' })
    await database.insert(applicationContacts).values({ applicationId: application, contactId: gone, isMain: true })
    await database.insert(mails).values({ applicationId: application, contactId: gone, template: 'follow-up', language: 'fr', subject: 'Relance', html: '<p>Bonjour</p>', text: 'Bonjour' })
    await database.insert(letters).values({ applicationId: application, contactId: gone, language: 'fr', placeAndDate: 'Nantes', subject: 'Candidature', greeting: 'Bonjour,', closing: 'Cordialement' })

    expect(await purgeAt()).toEqual({ ...NOTHING, contacts: 2 })
    expect((await database.select().from(contacts)).map(({ id }) => id).sort()).toEqual(kept.sort())
    expect([await database.$count(mails), await database.$count(letters)]).toEqual([0, 0])
    // The application stays without the name, and its own three years do not start again.
    expect(await database.select().from(applications)).toMatchObject([{ id: application, notes: 'Appeler … lundi', updatedAt }])
  })

  it('deletes an application three years after its last change, with its trail', async () => {
    const { database } = area.test
    const gone = await addApplication({ updatedAt: monthsAgo(36, -1) })
    const kept = await addApplication({ updatedAt: monthsAgo(36, 1) })
    await database.insert(applicationEvents).values({ applicationId: gone, type: 'sent' })
    expect(await purgeAt()).toEqual({ ...NOTHING, applications: 1 })
    expect(await database.select({ id: applications.id }).from(applications)).toEqual([{ id: kept }])
    expect(await database.$count(applicationEvents)).toBe(0)
  })

  it('deletes the entries of the audit log after twelve months', async () => {
    const { database } = area.test
    await database.insert(auditLog).values([{ action: 'before', result: 'ok', createdAt: monthsAgo(12, -1) }, { action: 'after', result: 'ok', createdAt: monthsAgo(12, 1) }])
    expect(await purgeAt()).toEqual({ ...NOTHING, auditEntries: 1 })
    expect(await database.select({ total: count() }).from(auditLog).where(eq(auditLog.action, 'after'))).toEqual([{ total: 1 }])
  })

  it('deletes the challenges and the sessions that expired', async () => {
    const { database } = area.test
    const [passkey] = await database.insert(passkeys).values({ credentialId: crypto.randomUUID(), publicKey: 'made-up', backedUp: true, deviceType: 'multiDevice', label: 'Mac' }).returning()
    const common = { passkeyId: passkey!.id, browser: 'Safari sur Mac', ipHash: 'made-up' }
    await database.insert(sessions).values([{ ...common, id: 'over', expiresAt: new Date(NOW.getTime() - 1000) }, { ...common, id: 'open', expiresAt: new Date(NOW.getTime() + 60_000) }])
    await database.insert(authChallenges).values([{ attemptId: 'over', challenge: 'made-up', createdAt: new Date(NOW.getTime() - 301_000) }, { attemptId: 'open', challenge: 'made-up', createdAt: NOW }])
    expect(await purgeAt()).toEqual({ ...NOTHING, sessions: 1, challenges: 1 })
    expect(await database.select({ id: sessions.id }).from(sessions)).toEqual([{ id: 'open' }])
  })

  it('does not trust a clock ahead of the one of the database', async () => {
    await addContact('Camille', { createdAt: monthsAgo(35) })
    await addApplication({ updatedAt: monthsAgo(35) })
    expect(await purgeAt(new Date(NOW.getTime() + 400 * DAY))).toEqual(NOTHING)
  })

  it('deletes nothing the second time, and shows only the first on the security screen', async () => {
    await addContact('Camille', { createdAt: monthsAgo(37) })
    await addApplication({ updatedAt: monthsAgo(37) })
    await addApplication({ updatedAt: monthsAgo(37) })
    expect(await purgeAt()).toEqual({ ...NOTHING, contacts: 1, applications: 2 })
    expect(await purgeAt()).toEqual(NOTHING)
    const { lastAuditEntries } = await import('../../server/repositories/audit')
    const shown = (await lastAuditEntries('ok', 20)).filter(({ action }) => action === 'data.purged')
    expect(shown[0]).toMatchObject({ target: '1 contact, 2 candidatures', result: 'ok', browser: null })
    expect(shown.every(({ target }) => target)).toBe(true)
    expect((await area.test.database.select().from(auditLog)).at(-1)).toMatchObject({ action: 'data.purged', target: null })
  })
})

describe('route of the purge', () => {
  /**
   * Calls the route as the timer does.
   * @param authorization The header sent, if any.
   * @param browser Who calls.
   * @returns The answer.
   */
  async function callRoute(authorization?: string, browser = new Browser()) {
    const { default: route } = await import('../../server/api/internal/purge.post')
    return browser.call(route, { headers: { 'origin': '', 'sec-fetch-site': '', ...(authorization && { authorization }) }, host: 'https://container.example' })
  }

  it('runs with its secret, and logs counts only', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => {})
    await addContact('Camille', { createdAt: monthsAgo(37) })
    expect(await callRoute(`Bearer ${SECRET}`)).toMatchObject({ status: 200, body: { contacts: 1 } })
    expect(log.mock.calls).toEqual([['[purge]', JSON.stringify({ ...NOTHING, contacts: 1 })]])
    log.mockRestore()
  })

  it('answers 404 without its secret, even to a session', async () => {
    await addContact('Camille', { createdAt: monthsAgo(37) })
    for (const wrong of [undefined, SECRET, 'Bearer ', `Bearer ${SECRET}x`]) expect((await callRoute(wrong)).status).toBe(404)
    expect((await callRoute(undefined, await openBrowser())).status).toBe(404)
    // No secret, or one too short, on the container: nobody can call it.
    for (const weak of ['', 'short']) {
      runtimeConfig.purgeSecret = weak
      expect((await callRoute(`Bearer ${weak}`)).status).toBe(404)
    }
    expect(await area.test.database.$count(contacts)).toBe(1)
  })
})
