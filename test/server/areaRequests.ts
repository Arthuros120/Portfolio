import type { RequestEvent } from 'nuxt/server'
import { defineWebAuthnAuthenticateEventHandler } from '#auth-server/lib/webauthn/authenticate.js'
import { defineWebAuthnRegisterEventHandler } from '#auth-server/lib/webauthn/register.js'
import { clearUserSession, getUserSession, replaceUserSession } from '#auth-server/utils/session.js'
import { runtimeConfig } from './runtimeConfig'

// The routes find these without an import, as Nuxt provides them.
Object.assign(globalThis, { defineWebAuthnAuthenticateEventHandler, defineWebAuthnRegisterEventHandler, clearUserSession, getUserSession, replaceUserSession })

/** A route of the private area. */
type Route = (event: RequestEvent) => unknown

/** What a test may change in a request. */
export interface CallOptions {
  /** The body, sent as JSON. */
  body?: unknown
  /** The method. */
  method?: string
  /** Headers added to those of a browser on the site, or replacing them. */
  headers?: Record<string, string>
  /** The origin the server is reached under. */
  host?: string
  /** The parameters of the route. */
  params?: Record<string, string>
  /** The query of the address. */
  query?: Record<string, string>
}

/** The result of a call: its status, its body and the cookies it sets. */
export interface CallResult { status: number, body: Record<string, unknown>, data?: unknown, cookies: string[] }

/** A browser: it calls the routes and keeps the session cookie, as one would. */
export class Browser {
  /** The session cookie, empty when there is none. */
  cookie = ''

  /**
   * Calls a route.
   * @param route The route.
   * @param options What differs from a plain `POST` of the site's own pages.
   * @returns Its answer, refusals included.
   */
  async call(route: Route, options: CallOptions = {}): Promise<CallResult> {
    const { body, method = 'POST', headers = {}, host = runtimeConfig.adminOrigin, params = {}, query = {} } = options
    const sent = new Headers({
      'origin': runtimeConfig.adminOrigin, 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'x-real-ip': '192.0.2.1',
      'user-agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15', 'cookie': this.cookie, ...headers,
    })
    const text = body === undefined ? '' : JSON.stringify(body)
    // The body can be read several times, as Nuxt's own server allows.
    const event = { req: { method, headers: sent, url: `${host}/api/admin?${new URLSearchParams(query)}`, text: async () => text }, res: { status: 200, headers: new Headers() }, context: { params } }
    let result: Pick<CallResult, 'status' | 'body' | 'data'>
    try {
      result = { status: 200, body: await route(event as unknown as RequestEvent) as Record<string, unknown> }
    }
    catch (error) {
      const { status, message, data } = error as { status?: number, message: string, data?: unknown }
      if (!status) throw error
      result = { status, body: { message }, data }
    }
    const cookies = event.res.headers.getSetCookie()
    for (const cookie of cookies) this.cookie = cookie.includes('Max-Age=0') ? '' : cookie.split(';')[0]!
    return { ...result, cookies }
  }
}
