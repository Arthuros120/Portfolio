import { describe, expect, it } from 'vitest'
import language, { preferredLanguage } from '../../server/language'

/**
 * Asks the home page's language handler about one request and records its answer.
 * @param path The requested path and query.
 * @param headers The request's headers.
 * @returns The status and headers sent, empty when the request was left to the next handler.
 */
function answer(path: string, headers: Record<string, string>) {
  const sent: { status?: number, headers: Record<string, string> } = { headers: {} }
  const res = {
    /**
     * Records a header.
     * @param name The header's name.
     * @param value Its value.
     */
    setHeader(name: string, value: string) { sent.headers[name] = value },
    /**
     * Records the status and headers.
     * @param status The HTTP status.
     * @param headers The headers.
     */
    writeHead(status: number, headers: Record<string, string>) { Object.assign(sent, { status, headers: { ...sent.headers, ...headers } }) },
    /** Ends the answer. */
    end() {},
  }
  language({ path, node: { req: { method: 'GET', headers }, res } } as never)
  return sent
}

describe('preferredLanguage', () => {
  it('takes the cookie first, then the best language the site has, then English', () => {
    expect(preferredLanguage({ 'cookie': 'theme=dark; lang=fr', 'accept-language': 'en' })).toBe('fr')
    expect(preferredLanguage({ 'accept-language': 'de-DE,fr;q=0.8,en;q=0.5' })).toBe('fr')
    expect(preferredLanguage({ 'accept-language': 'en;q=0.4,fr-FR;q=0.9' })).toBe('fr')
    expect(preferredLanguage({ 'accept-language': 'de-DE' })).toBe('en')
    expect(preferredLanguage({ 'accept-language': 'fr;q=0, en' })).toBe('en')
  })

  it('follows the "FR" link of an English page of the site, before the cookie does', () => {
    const headers = { 'host': 'example.fr', 'cookie': 'lang=en', 'accept-language': 'en' }
    expect(preferredLanguage({ ...headers, referer: 'https://example.fr/en?project=monorga' })).toBe('fr')
    for (const referer of ['https://example.fr/', 'https://example.fr/enedis', 'https://other.fr/en', 'about:blank', 'not an address']) {
      expect(preferredLanguage({ ...headers, referer })).toBe('en')
    }
  })

  it('says nothing for a request without either header, a crawler', () => {
    expect(preferredLanguage({})).toBeNull()
  })
})

describe('language', () => {
  it('sends an English visitor of / to /en with the query, privately', () => {
    expect(answer('/?step=isilog', { 'accept-language': 'en-US' })).toEqual({
      status: 302,
      headers: { 'vary': 'Cookie, Accept-Language, Referer, Accept-Encoding', 'location': '/en?step=isilog', 'cache-control': 'private, no-cache' },
    })
  })

  it('leaves French visitors, crawlers and other pages alone', () => {
    expect(answer('/', { 'accept-language': 'fr-FR' })).toEqual({ headers: { vary: 'Cookie, Accept-Language, Referer, Accept-Encoding' } })
    expect(answer('/', {})).toEqual({ headers: { vary: 'Cookie, Accept-Language, Referer, Accept-Encoding' } })
    expect(answer('/mentions-legales', { 'accept-language': 'en' })).toEqual({ headers: {} })
  })
})
