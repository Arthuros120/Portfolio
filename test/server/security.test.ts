import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { auditLog, passkeys, sessions, suppressions } from '../../server/database/schema'
import type { AuditAnswer, SessionRow } from '../../shared/admin/security'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

const MINUTE = 60_000
const IPHONE = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1'

let test: TestDatabase
let routes: Record<'session' | 'passkeys' | 'sessions' | 'revoke' | 'revokeAll' | 'audit', (event: never) => unknown>
let passkeyId: string

beforeAll(async () => {
  test = await createTestDatabase()
  await applyMigrations(test.url)
  runtimeConfig.databaseUrl = test.url
  routes = {
    session: (await import('../../server/api/admin/auth/session.get')).default,
    passkeys: (await import('../../server/api/admin/passkeys/index.get')).default,
    sessions: (await import('../../server/api/admin/sessions/index.get')).default,
    revoke: (await import('../../server/api/admin/sessions/[id].delete')).default,
    revokeAll: (await import('../../server/api/admin/sessions/index.delete')).default,
    audit: (await import('../../server/api/admin/audit.get')).default,
  }
})

afterAll(async () => {
  const { useDatabase } = await import('../../server/utils/database')
  await useDatabase().$client.end()
  await test.remove()
})

beforeEach(async () => {
  await test.database.delete(passkeys)
  const [saved] = await test.database.insert(passkeys)
    .values({ credentialId: 'made-up', publicKey: 'made-up', backedUp: true, deviceType: 'multiDevice', label: 'Mac' }).returning()
  passkeyId = saved!.id
})

/**
 * Opens a session, as the sign-in does once the passkey is checked.
 * @param headers What differs in the browser's headers.
 * @returns The browser.
 */
async function openBrowser(headers?: Record<string, string>): Promise<Browser> {
  const { createSession } = await import('../../server/utils/session')
  const browser = new Browser()
  await browser.call(event => createSession(event, passkeyId), { headers })
  return browser
}

/**
 * Reads the open sessions.
 * @param browser The browser that asks.
 * @returns The rows of the screen.
 */
const readSessions = async (browser: Browser) => (await browser.call(routes.sessions, { method: 'GET' })).body as unknown as SessionRow[]

/**
 * Reads the end of the audit log.
 * @param browser The browser that asks.
 * @returns The answer of its route.
 */
const readAudit = async (browser: Browser) => (await browser.call(routes.audit, { method: 'GET' })).body as unknown as AuditAnswer

describe('security screen', () => {
  it('lists the passkeys without their keys', async () => {
    const { body } = await (await openBrowser()).call(routes.passkeys, { method: 'GET' })
    expect(body).toEqual([{ id: passkeyId, label: 'Mac', createdAt: expect.any(Date), lastUsedAt: null }])
  })

  it('lists the sessions still open, under a name that is not their id', async () => {
    const mac = await openBrowser()
    await openBrowser({ 'user-agent': IPHONE })
    const [first] = await test.database.select().from(sessions)
    const common = { passkeyId, browser: 'Firefox', ipHash: 'made-up', expiresAt: new Date(Date.now() + MINUTE) }
    await test.database.insert(sessions).values([
      { ...common, id: 'revoked', revokedAt: new Date() },
      { ...common, id: 'expired', expiresAt: new Date(Date.now() - MINUTE) },
      { ...common, id: 'idle', lastSeenAt: new Date(Date.now() - 121 * MINUTE) },
    ])
    const rows = await readSessions(mac)
    expect(rows.map(({ browser, isCurrent }) => ({ browser, isCurrent }))).toEqual([{ browser: 'Safari sur iPhone', isCurrent: false }, { browser: 'Safari sur Mac', isCurrent: true }])
    expect(JSON.stringify(rows)).not.toContain(first!.id)
    expect(JSON.stringify(rows)).not.toContain('ipHash')
  })

  it('revokes a session from another browser, which is refused on its next request', async () => {
    const [mac, iphone] = [await openBrowser(), await openBrowser({ 'user-agent': IPHONE })]
    const { id } = (await readSessions(mac)).find(({ isCurrent }) => !isCurrent)!
    expect((await mac.call(routes.revoke, { method: 'DELETE', params: { id } })).status).toBe(200)
    expect((await iphone.call(routes.session, { method: 'GET' })).status).toBe(401)
    expect((await mac.call(routes.session, { method: 'GET' })).status).toBe(200)
    expect((await readAudit(mac)).entries[0]).toMatchObject({ action: 'session.revoked', target: 'Safari sur iPhone', result: 'ok', browser: 'Safari sur Mac' })
    // Already ended, its own, then an id that is not a fingerprint.
    const [own] = await readSessions(mac)
    for (const wrong of [id, own!.id, 'any']) expect((await mac.call(routes.revoke, { method: 'DELETE', params: { id: wrong } })).status).toBe(404)
  })

  it('revokes every session, this one too', async () => {
    const [mac, iphone] = [await openBrowser(), await openBrowser({ 'user-agent': IPHONE })]
    const copy = new Browser()
    copy.cookie = mac.cookie
    expect((await mac.call(routes.revokeAll, { method: 'DELETE' })).status).toBe(200)
    expect(mac.cookie).toBe('')
    for (const browser of [copy, iphone]) expect((await browser.call(routes.session, { method: 'GET' })).status).toBe(401)
    expect((await readAudit(await openBrowser())).entries[0]).toMatchObject({ action: 'session.revoked', target: null })
  })

  it('refuses both without a recent check of the passkey', async () => {
    const mac = await openBrowser()
    const [{ id }] = await readSessions(mac) as [SessionRow]
    await test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * MINUTE) })
    for (const [route, params] of [[routes.revoke, { id }], [routes.revokeAll, {}]] as const) {
      expect(await mac.call(route, { method: 'DELETE', params })).toMatchObject({ status: 403, data: { reason: 'fresh-sign-in' } })
    }
    expect((await test.database.select().from(sessions).where(eq(sessions.passkeyId, passkeyId)))[0]!.revokedAt).toBeNull()
  })

  it('shows the last twenty entries, whatever the refusals, and the number of objections, without a fingerprint', async () => {
    const mac = await openBrowser()
    await test.database.insert(auditLog).values(Array.from({ length: 25 }, (_match, index) => ({ action: 'mail.sent', target: `mail ${index}`, result: 'ok' as const, ipHash: 'made-up' })))
    await test.database.insert(auditLog).values(Array.from({ length: 30 }, () => ({ action: 'session.opened', result: 'refused' as const })))
    await test.database.insert(suppressions).values([{ emailHash: 'one' }, { emailHash: 'two' }])
    const { entries, objections } = await readAudit(mac)
    expect(entries.slice(0, 5).every(({ result }) => result === 'refused')).toBe(true)
    expect(entries.slice(5).map(({ target }) => target)).toEqual(Array.from({ length: 20 }, (_match, index) => `mail ${24 - index}`))
    expect(Object.keys(entries[0]!).sort()).toEqual(['action', 'browser', 'createdAt', 'id', 'result', 'target'])
    expect(objections).toBe(2)
  })
})
