import type { IncomingMessage, ServerResponse } from 'node:http'

// Language of the home page (Spec 11, decision 32): decided by the server before any byte is sent, so an English
// visitor never sees the French page first. On `/` only: the language link of an English page (without JavaScript, or
// opened in a new tab, the cookie does not say it yet), the `lang` cookie (the visitor's own choice), then
// Accept-Language, then English. A request with neither header (a crawler) gets French, the x-default.
// Registered by server/plugins/home-page.ts ahead of Nitro's static files, which would otherwise answer `/` first.

/**
 * Reads the language the visitor asked for.
 * @param headers The request's headers.
 * @returns `fr` or `en`, or null when the request says nothing (a crawler).
 */
export function preferredLanguage(headers: IncomingMessage['headers']): 'fr' | 'en' | null {
  if (comesFromEnglish(headers)) return 'fr'
  const cookie = /(?:^|;\s*)lang=(fr|en)(?:;|$)/.exec(headers.cookie ?? '')?.[1]
  if (cookie === 'fr' || cookie === 'en') return cookie
  const accepted = headers['accept-language']
  if (!accepted) return null
  // The first language of the list the site has, by quality; any other language falls back to English.
  const ranked = accepted.split(',')
    .map(part => part.trim().split(';q='))
    .map(([tag, quality]) => ({ tag: (tag ?? '').toLowerCase().slice(0, 2), quality: quality === undefined ? 1 : Number(quality) }))
    .filter(entry => entry.quality > 0)
    .sort((first, second) => second.quality - first.quality)
  return ranked.find(entry => entry.tag === 'fr' || entry.tag === 'en')?.tag === 'fr' ? 'fr' : 'en'
}

/**
 * Whether the visitor comes from an English page of this very site: the only link from there to `/` is "FR" (Spec 11).
 * @param headers The request's headers.
 * @returns True when the previous page was `/en` or one below it.
 */
function comesFromEnglish(headers: IncomingMessage['headers']): boolean {
  if (!headers.referer || !headers.host || !URL.canParse(headers.referer)) return false
  const { host, pathname } = new URL(headers.referer)
  return host === headers.host && /^\/en(?:\/|$)/.test(pathname)
}

/**
 * Sends an English visitor of `/` to `/en`, keeping the query (an open step or project). Every answer of `/` varies
 * with these headers, so a shared cache never gives one visitor's language to another.
 * @param event The request; only Node's own objects are read, so the unit test needs no Nitro.
 * @param event.path The requested path and query.
 * @param event.node The Node request and response.
 * @param event.node.req The Node request.
 * @param event.node.res The Node response.
 */
export default function language(event: { path: string, node: { req: IncomingMessage, res: ServerResponse } }) {
  const [path, query] = event.path.split('?', 2) as [string, string | undefined]
  if (path !== '/' || !['GET', 'HEAD'].includes(event.node.req.method ?? 'GET')) return
  event.node.res.setHeader('vary', 'Cookie, Accept-Language, Referer, Accept-Encoding')
  if (preferredLanguage(event.node.req.headers) !== 'en') return
  event.node.res.writeHead(302, { 'location': query ? `/en?${query}` : '/en', 'cache-control': 'private, no-cache' })
  event.node.res.end()
}
