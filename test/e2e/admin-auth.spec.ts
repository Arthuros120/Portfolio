import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ADMIN_ENVIRONMENT, prepareAdminDatabase } from './adminArea'

// The passkeys of a real browser, with Chromium's virtual authenticator (Spec 21). The refusals are in
// test/server/auth.test.ts: they need answers no browser would give.

test.skip(({ browserName }) => browserName !== 'chromium', 'only Chromium has a virtual authenticator')

/** The answer of a route: its status and its body. */
interface Answer { status: number, body: Record<string, unknown> }

/**
 * Gives the page a device that verifies its user, as Touch ID does.
 * @param page The page.
 * @returns What removes it.
 */
async function plugAuthenticator(page: Page): Promise<() => Promise<void>> {
  const session = await page.context().newCDPSession(page)
  await session.send('WebAuthn.enable')
  const { authenticatorId } = await session.send('WebAuthn.addVirtualAuthenticator', {
    options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
  })
  return async () => {
    await session.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId })
  }
}

/**
 * Calls a route from the page, as the screens will.
 * @param page The page.
 * @param path The route, after `/api/admin/`.
 * @param method The method.
 * @returns Its answer.
 */
async function call(page: Page, path: string, method = 'POST'): Promise<Answer> {
  return page.evaluate(async ({ path, method }) => {
    const answer = await fetch(`/api/admin/${path}`, { method, headers: { 'content-type': 'application/json' } })
    return { status: answer.status, body: await answer.json() }
  }, { path, method })
}

/**
 * Runs a whole passkey ceremony in the page: challenge, device, answer.
 * @param page The page.
 * @param route `register`, `authenticate` or `confirm`.
 * @param common What both requests carry.
 * @returns The site's last answer.
 */
async function ceremony(page: Page, route: string, common: Record<string, unknown> = {}): Promise<Answer> {
  return page.evaluate(async ({ route, common }) => {
    /**
     * Sends one request of the ceremony.
     * @param body Its own part of the body.
     * @returns The status and the body of the answer.
     */
    const send = async (body: Record<string, unknown>) => {
      const answer = await fetch(`/api/admin/auth/${route}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...common, ...body }) })
      return { status: answer.status, body: await answer.json() }
    }
    const start = await send({ verify: false })
    if (start.status !== 200) return start
    const { attemptId, creationOptions, requestOptions } = start.body
    const credential = creationOptions
      ? await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(creationOptions) })
      : await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(requestOptions) })
    return send({ verify: true, attemptId, response: (credential as PublicKeyCredential).toJSON() })
  }, { route, common })
}

test('setup, sign-in, sign-out, and a second passkey added then removed', async ({ page }) => {
  const database = await prepareAdminDatabase()
  test.skip(!database, 'no PostgreSQL on this machine: docker compose up -d')
  await page.goto('/')
  const unplugMac = await plugAuthenticator(page)

  const setup = { user: { userName: 'MacBook' }, setupToken: ADMIN_ENVIRONMENT.NUXT_ADMIN_SETUP_TOKEN }
  expect(await ceremony(page, 'register', setup)).toEqual({ status: 200, body: { verified: true } })
  expect((await ceremony(page, 'register', setup)).status).toBe(404)
  expect((await call(page, 'auth/session', 'GET')).status).toBe(401)
  expect(await page.context().cookies()).toEqual([])

  expect(await ceremony(page, 'authenticate')).toEqual({ status: 200, body: { verified: true } })
  expect((await call(page, 'auth/session', 'GET')).body).toMatchObject({ isFresh: true })
  const [cookie] = await page.context().cookies()
  expect(cookie).toMatchObject({ name: '__Host-session', httpOnly: true, secure: true, sameSite: 'Strict', path: '/', domain: 'localhost' })
  expect(await ceremony(page, 'confirm')).toEqual({ status: 200, body: { verified: true } })

  // A second device: the first one refuses to register twice.
  await unplugMac()
  await plugAuthenticator(page)
  expect(await ceremony(page, 'register', { user: { userName: 'iPhone' } })).toEqual({ status: 200, body: { verified: true } })
  const saved = await database!.query.passkeys.findMany()
  expect(saved.map(({ label }) => label).sort()).toEqual(['MacBook', 'iPhone'])
  const phone = saved.find(({ label }) => label === 'iPhone')!
  expect((await call(page, `passkeys/${phone.id}`, 'DELETE')).status).toBe(200)
  expect((await call(page, `passkeys/${saved.find(({ id }) => id !== phone.id)!.id}`, 'DELETE')).status).toBe(409)

  expect((await call(page, 'auth/sign-out')).status).toBe(200)
  expect(await page.context().cookies()).toEqual([])
  expect((await call(page, 'auth/session', 'GET')).status).toBe(401)
  await database!.$client.end()
})
