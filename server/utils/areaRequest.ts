import { createError, getRequestHeader, getRequestURL, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'

/** The methods that change nothing. */
const READ_METHODS = ['GET', 'HEAD']

/**
 * The relying party of the passkeys (Spec 21): set by the configuration, never read from the request.
 * @returns Its domain, to which the passkeys are bound, and its name.
 */
export function relyingParty(): { rpID: string, rpName: string } {
  return { rpID: new URL(useRuntimeConfig().adminOrigin).hostname, rpName: 'Arthur Hamelin' }
}

/**
 * Whether the private area is switched on: it exists only where its database and its secrets are given.
 * @returns False on staging, and in production until Arthur opens it.
 */
export function isAreaOpen(): boolean {
  const { databaseUrl, ipHashKey, appSecret } = useRuntimeConfig()
  return Boolean(databaseUrl && ipHashKey && appSecret)
}

/**
 * Refuses a request that the site's own pages did not send. The passkey ceremony takes the expected origin from the
 * request, so a request under another host name must stop here, before it starts.
 * @param event The request.
 */
export function requireAreaRequest(event: RequestEvent): void {
  if (!isAreaOpen()) throw createError({ status: 404, message: 'Not found' })
  const { adminOrigin } = useRuntimeConfig()
  if (getRequestURL(event, { xForwardedProto: true }).origin !== adminOrigin) throw createError({ status: 403, message: 'Forbidden' })
  if (READ_METHODS.includes(event.req.method)) return
  const sameOrigin = getRequestHeader(event, 'origin') === adminOrigin && getRequestHeader(event, 'sec-fetch-site') === 'same-origin'
  if (!sameOrigin) throw createError({ status: 403, message: 'Forbidden' })
  const type = getRequestHeader(event, 'content-type')?.split(';')[0]?.trim()
  if (type !== 'application/json') throw createError({ status: 415, message: 'JSON expected' })
}
