import type { IncomingMessage, ServerResponse } from 'node:http'
import { areaPath } from './utils/areaPath'

/** What the handler reads of Nitro's error. */
interface AreaError { statusCode?: number, message?: string, data?: unknown, unhandled?: boolean }

/** What the handler reads of the request; only Node's own types, as in error-pages.ts. */
interface ErrorEvent { path: string, node: { req: IncomingMessage, res: ServerResponse } }

/**
 * Answers a refusal of the private area's API. Nitro's own answer replaces the `no-store` of the route and repeats the
 * whole address, which can carry the id of an application or a search. Leaves the pages to the next handlers.
 * Registered by modules/private-area.ts.
 * @param error The error Nitro caught.
 * @param event The request being answered.
 */
export default function areaErrors(error: AreaError, event: ErrorEvent) {
  if (!areaPath(event.path.split('?')[0]!)?.isApi) return
  const { res } = event.node
  // The message of an error nobody expected may quote data; those of the area are written by hand.
  const body = error.unhandled ? { message: 'Server error' } : { message: error.message, data: error.data }
  res.statusCode = error.statusCode ?? 500
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify({ statusCode: res.statusCode, ...body }))
}
