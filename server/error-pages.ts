import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

// Server errors and refusals answer with the static pages written at build (Spec 15, decision 48): they need no
// rendering, so they still work when the app's own rendering is what failed. A 404 is left to Nuxt, whose error page
// keeps the header and footer. Runs before Nuxt's own handler (nuxt.config.ts, hook nitro:config).

/** The codes that have a static page of their own. */
const STATIC_CODES = [403, 500, 503]

/** Where the image keeps the public files: the server runs from /app (Dockerfile), next to .output/public. */
const ERRORS_DIR = process.env.ERROR_PAGES_DIR ?? join(process.cwd(), '.output/public/errors')

const pages = new Map<string, string>()

/**
 * Reads a static error page once, then keeps it in memory.
 * @param locale `fr` or `en`.
 * @param code One of the static codes.
 * @returns The page's HTML, or null when the file is missing.
 */
async function staticPage(locale: string, code: number) {
  const key = `${locale}/${code}`
  if (!pages.has(key)) {
    const html = await readFile(join(ERRORS_DIR, `${key}.html`), 'utf8').catch(() => null)
    if (html === null) return null
    pages.set(key, html)
  }
  return pages.get(key)!
}

/** What the handler reads of Nitro's error and event; only Node's own types, so the unit test needs no Nitro. */
interface ErrorEvent { path: string, handled?: boolean, node: { req: IncomingMessage, res: ServerResponse } }

/**
 * Answers a server error or a refusal with its static page, in the visitor's language. Leaves anything else, and
 * requests that do not ask for HTML, to the next handler (Nuxt's).
 * @param error The error Nitro caught.
 * @param error.statusCode Its HTTP status, unset for a crash.
 * @param event The request being answered.
 */
export default async function errorPages(error: { statusCode?: number }, event: ErrorEvent) {
  const status = error.statusCode ?? 500
  const code = status >= 500 && status !== 503 ? 500 : status
  if (!STATIC_CODES.includes(code) || !event.node.req.headers.accept?.includes('text/html')) return
  const locale = event.path.startsWith('/en/') || event.path === '/en' ? 'en' : 'fr'
  const html = await staticPage(locale, code)
  if (!html) return
  event.node.res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
  event.node.res.end(html)
}
