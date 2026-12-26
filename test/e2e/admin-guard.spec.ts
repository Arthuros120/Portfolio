import { expect, test } from '@playwright/test'
import { adminRoutes } from '../server/adminRoutes'
import { prepareAdminDatabase } from './adminArea'

// The guard of the private area on the running server (Specs 19, 21 and 29), without signing in.

/** The site while the private area is off. */
const AREA_OFF = 'http://localhost:4174'

const JSON_HEADERS = { 'origin': 'http://localhost:4173', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' }

test('every route of the API answers 401, whatever its address looks like', async ({ request }) => {
  const paths = adminRoutes().filter(({ path }) => !/auth\/(?:authenticate|register|password|register-password)$/.test(path)).map(({ path, method }) => ({ path, method }))
  const unknown = ['/api/admin', '/api/admin/unknown', '/API/admin/auth/session', '/api//admin/auth/session', '/api/%61dmin/auth/session'].map(path => ({ path, method: 'get' }))
  for (const { path, method } of [...paths, ...unknown]) {
    const answer = await request.fetch(path, { method, headers: JSON_HEADERS })
    expect(answer.status(), `${method} ${path}`).toBe(401)
    expect(answer.headers()['set-cookie'], path).toBeUndefined()
  }
  const headers = (await request.get('/api/admin/auth/session')).headers()
  expect(headers).toMatchObject({ 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow, noarchive', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' })
})

test('a change is refused from another site, or when it is not JSON', async ({ request }) => {
  const path = '/api/admin/auth/authenticate'
  for (const [headers, status] of [
    [{ ...JSON_HEADERS, origin: 'https://other.example' }, 403],
    [{ ...JSON_HEADERS, 'sec-fetch-site': 'cross-site' }, 403],
    [{ ...JSON_HEADERS, 'content-type': 'text/plain' }, 415],
  ] as const) expect((await request.post(path, { headers, data: '{"verify":false}' })).status()).toBe(status)
  expect((await request.post(path, { headers: JSON_HEADERS, data: `{"verify":"${'x'.repeat(100_000)}"}` })).status()).toBe(413)
})

test('the eleventh try of a sign-in in ten minutes is refused, for that address only', async ({ request }) => {
  /**
   * Asks for a challenge.
   * @param address The visitor's address, as Scaleway gives it.
   * @returns The status of the answer.
   */
  const ask = async (address: string) => (await request.post('/api/admin/auth/authenticate', {
    // `X-Forwarded-For` changes each time: a visitor who forges it gains nothing.
    headers: { ...JSON_HEADERS, 'x-real-ip': address, 'x-forwarded-for': String(Math.random()) }, data: { verify: true },
  })).status()
  // A try takes two requests; the limiter lets one more through.
  const statuses = []
  for (let index = 0; index < 22; index++) statuses.push(await ask('192.0.2.10'))
  expect(statuses).toEqual([...Array(21).fill(400), 429])
  expect(await ask('192.0.2.11')).toBe(400)
})

test('every page of the area is the same empty shell, refused and unknown to search engines', async ({ request, baseURL }) => {
  const shells = []
  for (const path of ['/admin', '/admin/candidatures/1234', '/admin/unknown?company=example', '/admin/']) {
    const answer = await request.get(path)
    expect(answer.status(), path).toBe(401)
    expect(answer.headers()['content-type']).toContain('text/html')
    shells.push((await answer.text()).replace(/nonce="[^"]*"/g, 'nonce'))
  }
  expect(new Set(shells).size).toBe(1)
  for (const path of ['/Admin/contacts', '/en/admin']) expect((await request.get(path)).status(), path).toBe(404)
  expect(shells[0]).not.toMatch(/og:|twitter:|name="description"|ld\+json|canonical|hreflang/)

  const answer = await request.get('/admin')
  const headers = answer.headers()
  expect(headers).toMatchObject({ 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow, noarchive', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY' })
  const policy = headers['content-security-policy']!
  const nonce = /'nonce-([^']+)'/.exec(policy)?.[1]
  expect(nonce).toBeTruthy()
  expect(policy).toContain('connect-src \'self\';')
  expect(policy).toContain('form-action \'self\';')
  expect(policy).toContain('frame-ancestors \'none\'')
  for (const [script] of (await answer.text()).matchAll(/<script[^>]*>/g)) expect(script).toContain(`nonce="${nonce}"`)
  expect((await (await request.get('/sitemap.xml', { baseURL })).text())).not.toContain('admin')
})

test('the setup page exists only while a passkey can be registered, and the area only where it is on', async ({ request }) => {
  test.skip(!await prepareAdminDatabase(), 'no PostgreSQL on this machine: docker compose up -d')
  expect((await request.get('/admin/setup')).status()).toBe(401)
  for (const path of ['/admin', '/admin/setup', '/admin/unknown', '/api/admin/auth/session']) expect((await request.get(`${AREA_OFF}${path}`)).status(), path).toBe(404)
})
