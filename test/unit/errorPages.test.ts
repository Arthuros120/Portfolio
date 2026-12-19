import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'

/** What the fake response recorded. */
interface Answer { status?: number, headers?: Record<string, string>, body?: string }

/**
 * Builds the part of a Nitro event the handler reads, with a response that records what it is given.
 * @param path The requested path.
 * @param accept The request's Accept header.
 * @returns The event and what was answered.
 */
function request(path: string, accept = 'text/html,application/xhtml+xml') {
  const answer: Answer = {}
  const res = {
    /**
     * Records the status and headers.
     * @param status The HTTP status.
     * @param headers The response headers.
     */
    writeHead(status: number, headers: Record<string, string>) { Object.assign(answer, { status, headers }) },
    /**
     * Records the body.
     * @param body The response body.
     */
    end(body: string) { answer.body = body },
  }
  return { answer, event: { path, node: { req: { headers: { accept } }, res } } as never }
}

let errorPages: (error: { statusCode?: number }, event: never) => Promise<void>

beforeAll(async () => {
  // The handler reads its folder once, when loaded: point it at fake pages first.
  const folder = mkdtempSync(join(tmpdir(), 'errors-'))
  for (const locale of ['fr', 'en']) {
    mkdirSync(join(folder, locale))
    for (const code of [403, 500, 503]) writeFileSync(join(folder, locale, `${code}.html`), `${locale} ${code}`)
  }
  process.env.ERROR_PAGES_DIR = folder
  errorPages = (await import('../../server/error-pages')).default
})

describe('errorPages', () => {
  it('answers a crash with the static 500 page in the visitor\'s language, never cached', async () => {
    const { answer, event } = request('/en/legal-notice')
    await errorPages({}, event)
    expect(answer).toEqual({ status: 500, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, body: 'en 500' })
  })

  it('keeps the real status of a 503 and a 502 but shows the matching page', async () => {
    const unavailable = request('/')
    await errorPages({ statusCode: 503 }, unavailable.event)
    expect([unavailable.answer.status, unavailable.answer.body]).toEqual([503, 'fr 503'])
    const gateway = request('/mentions-legales')
    await errorPages({ statusCode: 502 }, gateway.event)
    expect([gateway.answer.status, gateway.answer.body]).toEqual([502, 'fr 500'])
  })

  it('leaves a 404 and requests that are not for a page to Nuxt', async () => {
    const missing = request('/nope')
    await errorPages({ statusCode: 404 }, missing.event)
    const data = request('/_payload.json', 'application/json')
    await errorPages({ statusCode: 500 }, data.event)
    expect([missing.answer, data.answer]).toEqual([{}, {}])
  })
})
