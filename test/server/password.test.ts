import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { newCodeKey } from '../../shared/admin/passwordSignIn'
import { auditLog, passkeys, passwordSignIns, sessions, setupTokens } from '../../server/database/schema'
import { codeAt, codeStep } from '../../server/utils/oneTimeCode'
import type { OutgoingMail } from '../../server/utils/sendMail'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { area, openBrowser, useAreaDatabase } from './signedIn'

// The second way to sign in: a password and its six-digit code (Spec 21, flow 8).

const SETUP_TOKEN = 'setup-token-of-the-tests-long-enough-to-be-accepted'
const PASSWORD = 'un mot de passe inventé'
const MINUTE = 60_000

let routes: Record<'save' | 'enter' | 'confirm' | 'status' | 'remove' | 'session', (event: never) => unknown>
let key: string

useAreaDatabase()

beforeAll(async () => {
  routes = {
    save: (await import('../../server/api/admin/auth/register-password.post')).default,
    enter: (await import('../../server/api/admin/auth/password.post')).default,
    confirm: (await import('../../server/api/admin/auth/confirm-password.post')).default,
    status: (await import('../../server/api/admin/password/index.get')).default,
    remove: (await import('../../server/api/admin/password/index.delete')).default,
    session: (await import('../../server/api/admin/auth/session.get')).default,
  }
})

beforeEach(async () => {
  runtimeConfig.adminSetupToken = SETUP_TOKEN
  key = newCodeKey()
  for (const table of [sessions, passkeys, passwordSignIns, setupTokens]) await area.test.database.delete(table)
})

/**
 * Computes a code, as the app that holds the key does.
 * @param shift How many periods from now.
 * @returns Its six digits.
 */
const code = (shift = 0) => codeAt(key, codeStep(Date.now()) + shift)

/**
 * Finds a code that no neighbouring period shows.
 * @returns Its six digits.
 */
function wrongCode(): string {
  const good = [-2, -1, 0, 1, 2].map(code)
  return ['000000', '111111', '222222', '333333', '444444', '555555'].find(digits => !good.includes(digits))!
}

/**
 * Sets the password up.
 * @param browser The browser.
 * @param changes What differs from a setup with the token.
 * @returns The site's answer.
 */
const save = (browser: Browser, changes: Record<string, unknown> = { setupToken: SETUP_TOKEN }) => browser.call(routes.save, { body: { password: PASSWORD, key, code: code(), ...changes } })

/**
 * Signs in by password.
 * @param browser The browser.
 * @param digits The code.
 * @param password The password.
 * @returns The site's answer.
 */
const enter = (browser: Browser, digits = code(), password = PASSWORD) => browser.call(routes.enter, { body: { password, code: digits } })

/**
 * Lists the last entries of the audit log, the newest first.
 * @param limit How many.
 * @returns Their actions and results.
 */
const lastActions = async (limit = 1) => (await area.test.database.query.auditLog.findMany({ orderBy: (table, { desc }) => desc(table.id), limit })).map(({ action, result }) => `${action} ${result}`)

describe('codes', () => {
  it('are those of RFC 6238', () => {
    // The key and the last six digits of the values of its appendix B (SHA-1).
    const published = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'
    for (const [seconds, digits] of [[59, '287082'], [1111111109, '081804'], [1234567890, '005924'], [20000000000, '353130']] as const) {
      expect(codeAt(published, codeStep(seconds * 1000))).toBe(digits)
    }
  })
})

describe('setup', () => {
  it('saves one password with the setup token, encrypted, and signs nobody in', async () => {
    const browser = new Browser()
    expect((await save(browser)).body).toEqual({ saved: true })
    expect(browser.cookie).toBe('')
    const [saved] = await area.test.database.select().from(passwordSignIns)
    expect(saved!.sealed).not.toContain(key)
    expect(Buffer.from(saved!.sealed, 'base64url').toString('latin1')).not.toContain('hash')
    expect(await lastActions(2)).toEqual(['password.saved ok', 'setup.used ok'])
    // The token gave one way to sign in: it gives no other.
    expect((await save(browser)).status).toBe(404)
  })

  it('refuses a wrong token, no session, a wrong code, a short password and a weak key', async () => {
    expect((await save(new Browser(), { setupToken: 'wrong' })).status).toBe(401)
    expect((await save(new Browser(), {})).status).toBe(401)
    const setupToken = SETUP_TOKEN
    for (const changes of [{ code: wrongCode() }, { password: 'treize lettre' }, { key: 'ABC' }, { user: 'arthur' }]) {
      expect((await save(new Browser(), { setupToken, ...changes })).status).toBe(400)
    }
    expect(await area.test.database.select().from(passwordSignIns)).toHaveLength(0)
    // A refused setup does not use the token up.
    expect((await save(new Browser())).status).toBe(200)
  })

  it('changes after a fresh sign-in only, and ends the sessions of the former password', async () => {
    await save(new Browser())
    const former = new Browser()
    await enter(former)
    const browser = await openBrowser()
    await area.test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * MINUTE) })
    expect(await save(browser, {})).toMatchObject({ status: 403, data: { reason: 'fresh-sign-in' } })
    await area.test.database.update(sessions).set({ freshAt: new Date() })
    expect((await save(browser, { password: 'un autre mot de passe' })).status).toBe(200)
    expect((await former.call(routes.session, { method: 'GET' })).status).toBe(401)
    expect((await browser.call(routes.session, { method: 'GET' })).status).toBe(200)
    expect((await enter(new Browser())).status).toBe(401)
    expect((await enter(new Browser(), code(), 'un autre mot de passe')).status).toBe(200)
    expect(await area.test.database.select().from(passwordSignIns)).toHaveLength(1)
  })
})

// Before the hundred refusals below, which the log keeps and which close the sign-in for an hour.
describe('alerts', () => {
  it('tells him of the password saved, then of a browser never seen, once', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'password-alerts-'))
    runtimeConfig.mail.folder = folder
    /**
     * Reads the alerts written so far.
     * @returns Their subjects, in alphabetical order.
     */
    const subjects = async () => (await Promise.all((await readdir(folder)).map(async name => JSON.parse(await readFile(join(folder, name), 'utf8')) as OutgoingMail))).map(({ subject }) => subject).sort()
    try {
      await save(new Browser())
      expect(await subjects()).toEqual(['Un mot de passe a été enregistré'])
      const headers = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Firefox/140.0' }
      expect((await new Browser().call(routes.enter, { body: { password: PASSWORD, code: wrongCode() }, headers })).status).toBe(401)
      expect(await subjects()).toHaveLength(1)
      for (const shift of [0, 1]) {
        expect((await new Browser().call(routes.enter, { body: { password: PASSWORD, code: code(shift) }, headers })).status).toBe(200)
        expect(await subjects()).toEqual(['Connexion depuis un nouveau navigateur', 'Un mot de passe a été enregistré'])
      }
    }
    finally {
      runtimeConfig.mail.folder = ''
      await rm(folder, { recursive: true, force: true })
    }
  })
})

describe('sign-in', () => {
  it('opens a session with both, whatever the way an accent is typed', async () => {
    await save(new Browser())
    const browser = new Browser()
    const { status, cookies } = await enter(browser, code(), PASSWORD.normalize('NFD'))
    expect(status).toBe(200)
    expect(cookies[0]).toMatch(/^__Host-session=[^;]+; Max-Age=43200; Path=\/; HttpOnly; Secure; SameSite=Strict$/)
    expect((await browser.call(routes.session, { method: 'GET' })).body).toMatchObject({ isFresh: true })
    expect(await lastActions()).toEqual(['password.opened ok'])
  })

  it('gives one answer to every refusal, set up or not; only the log tells the wrong code apart', async () => {
    const refusal = { status: 401, body: { message: 'Sign-in refused' }, cookies: [] }
    expect(await enter(new Browser())).toMatchObject(refusal)
    await save(new Browser())
    expect(await enter(new Browser(), code(), 'un mauvais mot de passe')).toMatchObject(refusal)
    expect(await lastActions()).toEqual(['password.opened refused'])
    expect(await enter(new Browser(), wrongCode())).toMatchObject(refusal)
    expect(await lastActions()).toEqual(['password.code-refused refused'])
  })

  it('accepts a code once, even for two requests at the same moment, and none older than the last one', async () => {
    await save(new Browser())
    const digits = code()
    const statuses = await Promise.all([enter(new Browser(), digits), enter(new Browser(), digits)])
    expect(statuses.map(({ status }) => status).sort()).toEqual([200, 401])
    expect((await enter(new Browser(), code(-1))).status).toBe(401)
    expect((await enter(new Browser(), code(1))).status).toBe(200)
  })

  it('closes after ten wrong codes with the right password, never for a stranger without it', async () => {
    await save(new Browser())
    await area.test.database.update(passwordSignIns).set({ wrongCodes: 9 })
    await enter(new Browser(), wrongCode(), 'un mauvais mot de passe')
    expect((await area.test.database.select().from(passwordSignIns))[0]!.wrongCodes).toBe(9)
    await enter(new Browser(), wrongCode())
    expect((await enter(new Browser())).status).toBe(401)
    const browser = await openBrowser()
    expect((await browser.call(routes.status, { method: 'GET' })).body).toMatchObject({ saved: { isClosed: true } })
    // Set up again, it opens.
    await save(browser, {})
    expect((await enter(new Browser())).status).toBe(200)
  })

  it('counts a wrong code as a refusal, or the lock would tell that the password was right', async () => {
    await save(new Browser())
    const { countRefusals } = await import('../../server/repositories/passwordSignIn')
    const since = new Date()
    await enter(new Browser(), wrongCode())
    await enter(new Browser(), wrongCode(), 'un mauvais mot de passe')
    expect(await countRefusals(['password.opened', 'password.code-refused'], since)).toBe(2)
  })

  it('no longer looks after a hundred refusals in an hour, and stops filling the log', async () => {
    await save(new Browser())
    await area.test.database.insert(auditLog).values(Array.from({ length: 100 }, () => ({ action: 'password.opened', result: 'refused' as const })))
    const before = await area.test.database.$count(auditLog)
    expect((await enter(new Browser())).status).toBe(401)
    expect(await area.test.database.$count(auditLog)).toBe(before)
    // His open session can still be confirmed.
    const browser = await openBrowser()
    expect((await browser.call(routes.confirm, { body: { password: PASSWORD, code: code() } })).status).toBe(200)
  })

  it('no longer opens once the secret of the site changed', async () => {
    await save(new Browser())
    const { appSecret } = runtimeConfig
    runtimeConfig.appSecret = 'another-secret-of-the-tests-long-enough'
    try {
      // The refusals of the test before still count.
      const { checkPassword } = await import('../../server/utils/passwordSignIn')
      let isRight = true
      await new Browser().call(async (event) => {
        isRight = await checkPassword(event, 'password.confirmed', { password: PASSWORD, code: code() })
      })
      expect(isRight).toBe(false)
    }
    finally {
      runtimeConfig.appSecret = appSecret
    }
  })
})

describe('open session', () => {
  it('confirms with both, and a mistyped code does not end it', async () => {
    await save(new Browser())
    const browser = await openBrowser()
    await area.test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * MINUTE) })
    expect((await browser.call(routes.confirm, { body: { password: PASSWORD, code: wrongCode() } })).status).toBe(403)
    expect((await browser.call(routes.session, { method: 'GET' })).body).toMatchObject({ isFresh: false })
    expect((await browser.call(routes.confirm, { body: { password: PASSWORD, code: code() } })).status).toBe(200)
    expect((await browser.call(routes.session, { method: 'GET' })).body).toMatchObject({ isFresh: true })
    expect((await new Browser().call(routes.confirm, { body: { password: PASSWORD, code: code(1) } })).status).toBe(401)
  })

  it('removes the password with its sessions, unless there is no passkey', async () => {
    await save(new Browser())
    const [saved] = await area.test.database.select().from(passwordSignIns)
    const { createSession } = await import('../../server/utils/session')
    const browser = new Browser()
    await browser.call(event => createSession(event, null))
    expect((await browser.call(routes.status, { method: 'GET' })).body).toEqual({ saved: { createdAt: saved!.createdAt, lastUsedAt: null, isClosed: false } })
    expect((await browser.call(routes.remove, { method: 'DELETE' })).status).toBe(409)
    const other = await openBrowser()
    expect((await other.call(routes.remove, { method: 'DELETE' })).status).toBe(200)
    expect(await lastActions()).toEqual(['password.removed ok'])
    expect((await browser.call(routes.session, { method: 'GET' })).status).toBe(401)
    expect((await other.call(routes.remove, { method: 'DELETE' })).status).toBe(404)
    expect((await area.test.database.select().from(auditLog).where(eq(auditLog.action, 'password.removed')))).toHaveLength(1)
  })
})
