import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { count, eq } from 'drizzle-orm'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { auditLog, authChallenges, passkeys, sessions, setupTokens } from '../../server/database/schema'
import type { OutgoingMail } from '../../server/utils/sendMail'
import { Browser } from './areaRequests'
import type { CallOptions } from './areaRequests'
import { Authenticator } from './authenticator'
import type { AnswerOptions } from './authenticator'
import siteContent from './mailContent'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

const SETUP_TOKEN = 'setup-token-of-the-tests-long-enough-to-be-accepted'
const MINUTE = 60_000

let test: TestDatabase
let routes: Record<'register' | 'authenticate' | 'confirm' | 'signOut' | 'session' | 'removePasskey', (event: never) => unknown>

beforeAll(async () => {
  test = await createTestDatabase()
  await applyMigrations(test.url)
  runtimeConfig.databaseUrl = test.url
  // After areaRequests.ts, which provides what the routes find without an import.
  routes = {
    register: (await import('../../server/api/admin/auth/register.post')).default,
    authenticate: (await import('../../server/api/admin/auth/authenticate.post')).default,
    confirm: (await import('../../server/api/admin/auth/confirm.post')).default,
    signOut: (await import('../../server/api/admin/auth/sign-out.post')).default,
    session: (await import('../../server/api/admin/auth/session.get')).default,
    removePasskey: (await import('../../server/api/admin/passkeys/[id].delete')).default,
  }
})

afterAll(async () => {
  const { useDatabase } = await import('../../server/utils/database')
  await useDatabase().$client.end()
  await test.remove()
})

beforeEach(async () => {
  runtimeConfig.adminSetupToken = SETUP_TOKEN
  await test.database.delete(passkeys)
  await test.database.delete(setupTokens)
  await test.database.delete(authChallenges)
})

/** The two answers of the site to the first request of a ceremony. */
interface Started { attemptId: string, creationOptions: { challenge: string, excludeCredentials: unknown[] }, requestOptions: { challenge: string } }

/**
 * Registers a passkey.
 * @param browser The browser.
 * @param device Its passkey.
 * @param setupToken The setup token; none for a browser already signed in.
 * @param options What differs in the device's answer.
 * @returns The site's answer.
 */
async function register(browser: Browser, device: Authenticator, setupToken?: string, options?: AnswerOptions) {
  const common = { user: { userName: 'MacBook' }, ...setupToken && { setupToken } }
  const start = await browser.call(routes.register, { body: { ...common, verify: false } })
  if (start.status !== 200) return start
  const { attemptId, creationOptions } = start.body as unknown as Started
  return browser.call(routes.register, { body: { ...common, verify: true, attemptId, response: device.register(creationOptions.challenge, options) } })
}

/**
 * Asks for a challenge and prepares its answer.
 * @param browser The browser.
 * @param device Its passkey.
 * @param options What differs in the device's answer.
 * @returns The second request of the sign-in, not sent.
 */
async function prepareSignIn(browser: Browser, device: Authenticator, options?: AnswerOptions): Promise<CallOptions> {
  const { attemptId, requestOptions } = (await browser.call(routes.authenticate, { body: { verify: false } })).body as unknown as Started
  return { body: { verify: true, attemptId, response: device.authenticate(requestOptions.challenge, options) } }
}

/**
 * Signs in.
 * @param browser The browser.
 * @param device Its passkey.
 * @param options What differs in the device's answer.
 * @returns The site's answer.
 */
async function signIn(browser: Browser, device: Authenticator, options?: AnswerOptions) {
  return browser.call(routes.authenticate, await prepareSignIn(browser, device, options))
}

/**
 * Registers a passkey with the setup token, then signs in with it.
 * @returns The browser and its passkey.
 */
async function signedIn() {
  const browser = new Browser()
  const device = new Authenticator()
  await register(browser, device, SETUP_TOKEN)
  await signIn(browser, device)
  return { browser, device }
}

/**
 * Tells whether a browser is signed in.
 * @param browser The browser.
 * @returns The status of the session route.
 */
const sessionStatus = async (browser: Browser) => (await browser.call(routes.session, { method: 'GET' })).status

/**
 * Reads the last entry of the audit log.
 * @returns The entry.
 */
async function lastAudit() {
  return (await test.database.query.auditLog.findMany({ orderBy: (table, { desc }) => desc(table.id), limit: 1 }))[0]
}

describe('setup', () => {
  it('registers the first passkey with the setup token, and signs nobody in', async () => {
    const browser = new Browser()
    expect((await register(browser, new Authenticator(), SETUP_TOKEN)).body).toEqual({ verified: true })
    const [saved] = await test.database.select().from(passkeys)
    expect(saved).toMatchObject({ label: 'MacBook', backedUp: true, deviceType: 'multiDevice', transports: ['internal'], counter: 0 })
    expect(browser.cookie).toBe('')
  })

  it('refuses a wrong token and notes it', async () => {
    expect((await register(new Browser(), new Authenticator(), 'wrong')).status).toBe(401)
    expect(await lastAudit()).toMatchObject({ action: 'setup.used', result: 'refused', browser: 'Safari sur Mac' })
  })

  it('refuses a token already used', async () => {
    await register(new Browser(), new Authenticator(), SETUP_TOKEN)
    expect((await register(new Browser(), new Authenticator(), SETUP_TOKEN)).status).toBe(404)
  })

  it('saves one passkey when two registrations of the same token cross', async () => {
    const starts = await Promise.all([new Browser(), new Browser()].map(async (browser) => {
      const common = { user: { userName: 'MacBook' }, setupToken: SETUP_TOKEN }
      const { attemptId, creationOptions } = (await browser.call(routes.register, { body: { ...common, verify: false } })).body as unknown as Started
      return { browser, body: { ...common, verify: true, attemptId, response: new Authenticator().register(creationOptions.challenge) } }
    }))
    const statuses = await Promise.all(starts.map(async ({ browser, body }) => (await browser.call(routes.register, { body })).status))
    expect(statuses.filter(status => status === 200)).toHaveLength(1)
    expect(await test.database.select().from(passkeys)).toHaveLength(1)
  })

  it('does not exist without a setup token, or with a short one', async () => {
    for (const token of ['', 'short']) {
      runtimeConfig.adminSetupToken = token
      expect((await register(new Browser(), new Authenticator(), SETUP_TOKEN)).status).toBe(404)
      expect((await register(new Browser(), new Authenticator(), 'short')).status).toBe(404)
    }
  })

  it('refuses a device that did not verify the user', async () => {
    expect((await register(new Browser(), new Authenticator(), SETUP_TOKEN, { isVerified: false })).status).toBe(400)
    expect(await test.database.select().from(passkeys)).toHaveLength(0)
  })
})

describe('sign-in', () => {
  it('opens a session, whose cookie holds nothing readable', async () => {
    const { browser, device } = await signedIn()
    const { cookies } = await signIn(browser, device)
    expect(cookies).toHaveLength(1)
    expect(cookies[0]).toMatch(/^__Host-session=[^;]+; Max-Age=43200; Path=\/; HttpOnly; Secure; SameSite=Strict$/)
    const saved = await test.database.select().from(sessions)
    expect(saved).toHaveLength(2)
    for (const { id, ipHash } of saved) {
      expect(cookies[0]).not.toContain(id)
      expect(ipHash).toMatch(/^[\da-f]{64}$/)
    }
    const { status, body } = await browser.call(routes.session, { method: 'GET' })
    expect(status).toBe(200)
    expect(body).toMatchObject({ browser: 'Safari sur Mac', isFresh: true })
  })

  it('answers the same way whether a passkey exists or not', async () => {
    const before = await new Browser().call(routes.authenticate, { body: { verify: false } })
    await register(new Browser(), new Authenticator(), SETUP_TOKEN)
    const after = await new Browser().call(routes.authenticate, { body: { verify: false } })
    expect(Object.keys(after.body)).toEqual(Object.keys(before.body))
    expect({ ...after.body.requestOptions as object, challenge: '' }).toEqual({ ...before.body.requestOptions as object, challenge: '' })
  })

  it('refuses an unknown passkey, and an unverified user', async () => {
    const { device } = await signedIn()
    expect(await signIn(new Browser(), new Authenticator())).toMatchObject({ status: 401, body: { message: 'Sign-in refused' }, cookies: [] })
    expect(await signIn(new Browser(), device, { isVerified: false })).toMatchObject({ status: 401, body: { message: 'Sign-in refused' }, cookies: [] })
    expect(await lastAudit()).toMatchObject({ action: 'session.opened', result: 'refused' })
  })

  it('refuses an answer sent twice', async () => {
    const { device } = await signedIn()
    const request = await prepareSignIn(new Browser(), device)
    expect((await new Browser().call(routes.authenticate, request)).status).toBe(200)
    expect((await new Browser().call(routes.authenticate, request)).status).toBe(401)
  })

  it('refuses a challenge older than five minutes', async () => {
    const { device } = await signedIn()
    const request = await prepareSignIn(new Browser(), device)
    await test.database.update(authChallenges).set({ createdAt: new Date(Date.now() - 5 * MINUTE - 1000) })
    expect((await new Browser().call(routes.authenticate, request)).status).toBe(401)
  })

  it('refuses another origin, in the answer, in the request and as the host', async () => {
    const { device } = await signedIn()
    const other = 'https://other.example'
    expect((await signIn(new Browser(), device, { origin: other })).status).toBe(401)
    const refusals: CallOptions[] = [
      { host: other }, { headers: { origin: other } }, { headers: { 'sec-fetch-site': 'same-site' } }, { host: other, headers: { origin: other } },
    ]
    for (const options of refusals) expect((await new Browser().call(routes.authenticate, { body: { verify: false }, ...options })).status).toBe(403)
    expect((await new Browser().call(routes.authenticate, { body: { verify: false }, headers: { 'content-type': 'text/plain' } })).status).toBe(415)
  })

  it('refuses a counter that goes backwards, and only then', async () => {
    const { browser, device } = await signedIn()
    expect((await signIn(browser, device, { counter: 5 })).status).toBe(200)
    for (const counter of [5, 4, 0]) {
      expect((await signIn(new Browser(), device, { counter })).status).toBe(401)
    }
    const [alerts] = await test.database.select({ count: count() }).from(auditLog).where(eq(auditLog.action, 'passkey.counter-went-back'))
    expect(alerts?.count).toBe(3)
    expect((await signIn(browser, device, { counter: 6 })).status).toBe(200)
  })

  it('refuses a body it does not know', async () => {
    for (const body of [undefined, null, {}, { verify: true }, { verify: false, userName: 'arthur' }]) {
      expect((await new Browser().call(routes.authenticate, { body })).status).toBe(400)
    }
  })
})

describe('session', () => {
  it('refuses a visitor without a session, and gives no cookie', async () => {
    expect(await new Browser().call(routes.session, { method: 'GET' })).toMatchObject({ status: 401, cookies: [] })
  })

  it('refuses a session of 12 h 01, even in use', async () => {
    const { browser } = await signedIn()
    const past = Date.now() - (12 * 60 + 1) * MINUTE
    await test.database.update(sessions).set({ createdAt: new Date(past), expiresAt: new Date(past + 12 * 60 * MINUTE) })
    expect(await sessionStatus(browser)).toBe(401)
    expect(browser.cookie).toBe('')
  })

  it('refuses a session idle for 2 h 01, and keeps one used in time', async () => {
    const { browser } = await signedIn()
    await test.database.update(sessions).set({ lastSeenAt: new Date(Date.now() - 119 * MINUTE) })
    expect(await sessionStatus(browser)).toBe(200)
    const [seen] = await test.database.select().from(sessions)
    expect(Date.now() - seen!.lastSeenAt.getTime()).toBeLessThan(MINUTE)
    await test.database.update(sessions).set({ lastSeenAt: new Date(Date.now() - 121 * MINUTE) })
    expect(await sessionStatus(browser)).toBe(401)
  })

  it('refuses a revoked session, one or all', async () => {
    const { revokeAllSessions, revokeSession } = await import('../../server/utils/session')
    const { browser, device } = await signedIn()
    const [opened] = await test.database.select().from(sessions)
    await revokeSession(opened!.id)
    expect(await sessionStatus(browser)).toBe(401)
    await signIn(browser, device)
    expect(await sessionStatus(browser)).toBe(200)
    await revokeAllSessions()
    expect(await sessionStatus(browser)).toBe(401)
  })

  it('ends at the sign-out, for a copy of the cookie too', async () => {
    const { browser } = await signedIn()
    const copy = new Browser()
    copy.cookie = browser.cookie
    expect((await browser.call(routes.signOut)).status).toBe(200)
    expect(browser.cookie).toBe('')
    expect(await sessionStatus(copy)).toBe(401)
  })

  it('refuses a cookie the site did not seal', async () => {
    const browser = new Browser()
    browser.cookie = '__Host-session=made-up'
    expect(await sessionStatus(browser)).toBe(401)
    expect(browser.cookie).toBe('')
  })
})

describe('passkeys', () => {
  it('adds and removes one after a fresh sign-in only', async () => {
    const { browser, device } = await signedIn()
    await test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * MINUTE) })
    const phone = new Authenticator()
    expect(await register(browser, phone)).toMatchObject({ status: 403, data: { reason: 'fresh-sign-in' } })

    const { attemptId, requestOptions } = (await browser.call(routes.confirm, { body: { verify: false } })).body as unknown as Started
    expect((await browser.call(routes.confirm, { body: { verify: true, attemptId, response: device.authenticate(requestOptions.challenge) } })).status).toBe(200)
    expect(await test.database.select().from(sessions)).toHaveLength(1)
    expect((await register(browser, phone)).status).toBe(200)

    const added = await test.database.query.passkeys.findFirst({ where: eq(passkeys.credentialId, phone.id.toString('base64url')) })
    expect((await signIn(new Browser(), phone)).status).toBe(200)
    expect((await browser.call(routes.removePasskey, { method: 'DELETE', params: { id: added!.id } })).status).toBe(200)
    expect((await signIn(new Browser(), phone)).status).toBe(401)
    // The sessions the removed passkey opened went with it.
    expect(await test.database.select().from(sessions)).toHaveLength(1)
  })

  it('does not add one, nor confirm, without a session', async () => {
    expect((await register(new Browser(), new Authenticator())).status).toBe(401)
    expect((await new Browser().call(routes.confirm, { body: { verify: false } })).status).toBe(401)
  })

  it('tells the device which passkeys are already saved', async () => {
    const { browser, device } = await signedIn()
    const { creationOptions } = (await browser.call(routes.register, { body: { user: { userName: 'iPhone' }, verify: false } })).body as unknown as Started
    expect(creationOptions.excludeCredentials).toEqual([{ id: device.id.toString('base64url'), type: 'public-key' }])
  })

  it('refuses to remove the last one, or an unknown one', async () => {
    const { browser } = await signedIn()
    const [only] = await test.database.select().from(passkeys)
    expect((await browser.call(routes.removePasskey, { method: 'DELETE', params: { id: only!.id } })).status).toBe(409)
    expect((await browser.call(routes.removePasskey, { method: 'DELETE', params: { id: 'unknown' } })).status).toBe(404)
    expect(await sessionStatus(browser)).toBe(200)
  })
})

describe('alerts', () => {
  beforeEach(async () => {
    runtimeConfig.mail.folder = await mkdtemp(join(tmpdir(), 'alerts-'))
  })
  afterEach(async () => {
    await rm(runtimeConfig.mail.folder, { recursive: true, force: true })
    runtimeConfig.mail.folder = ''
  })

  /**
   * Reads the alerts written since the last time, which are then forgotten.
   * @returns The alerts.
   */
  async function alerts(): Promise<OutgoingMail[]> {
    const { folder } = runtimeConfig.mail
    return Promise.all((await readdir(folder)).map(async (name) => {
      const alert = JSON.parse(await readFile(join(folder, name), 'utf8')) as OutgoingMail
      await rm(join(folder, name))
      return alert
    }))
  }

  it('tells him of a new passkey, of a browser never seen, and of a passkey that may be copied', async () => {
    const { browser, device } = await signedIn()
    const [added, ...others] = await alerts()
    expect(others).toEqual([])
    expect(added).toMatchObject({ subject: 'Une clé d’accès a été ajoutée', to: { address: siteContent.contact.email } })
    expect(added!.text).toContain('Clé d’accès : MacBook\nNavigateur : Safari sur Mac')
    const headers = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Firefox/140.0' }
    /**
     * Signs in from another computer.
     * @returns The site's answer.
     */
    const elsewhere = async () => browser.call(routes.authenticate, { ...await prepareSignIn(browser, device), headers })
    await elsewhere()
    expect((await alerts()).map(({ subject }) => subject)).toEqual(['Connexion depuis un nouveau navigateur'])
    await elsewhere()
    expect(await alerts()).toEqual([])
    await signIn(browser, device, { counter: 9 })
    expect((await signIn(browser, device, { counter: 8 })).status).toBe(401)
    expect((await alerts()).map(({ subject }) => subject)).toEqual(['Une clé d’accès a peut-être été copiée'])
  })

  it('never stops the sign-in when the alert cannot leave', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await rm(runtimeConfig.mail.folder, { recursive: true })
    await writeFile(runtimeConfig.mail.folder, 'not a folder')
    const { browser } = await signedIn()
    expect(await sessionStatus(browser)).toBe(200)
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })
})

describe('area switched off', () => {
  it('answers 404 everywhere without its secrets', async () => {
    runtimeConfig.ipHashKey = ''
    expect((await new Browser().call(routes.authenticate, { body: { verify: false } })).status).toBe(404)
    expect(await sessionStatus(new Browser())).toBe(404)
    runtimeConfig.ipHashKey = 'a-key-of-the-tests'
    // Without it, the people who objected would no longer be recognised.
    const { suppressionKey } = runtimeConfig
    runtimeConfig.suppressionKey = ''
    expect(await sessionStatus(new Browser())).toBe(404)
    Object.assign(runtimeConfig, { suppressionKey })
  })
})
