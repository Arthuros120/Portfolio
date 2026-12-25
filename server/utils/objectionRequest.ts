import { createError, defineEventHandler, getRequestHeader, getRouterParam } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { OBJECTION_DONE } from '../../shared/objection'
import { insertAuditEntry } from '../repositories/audit'
import { recordObjection } from '../repositories/objections'
import { withoutDetails } from './areaErrors'
import { isAreaOpen } from './areaRequest'
import { hashedObjectionToken } from './objectionToken'
import { hashedEmail } from './suppressions'

/** The largest body accepted, in bytes: the two forms below need less than a hundred. */
const MAX_BODY = 2_000

/** What a mail application posts for its own “Unsubscribe” button (RFC 8058), as a form of either kind. */
const ONE_CLICK = /(?:^|&|name="?)List-Unsubscribe(?:=|"?\s+)One-Click/i

/** The code of PostgreSQL for two transactions that wait for each other. */
const DEADLOCK = '40P01'

/** What the button of the page posts. */
const CONFIRMED = /^confirm=yes$/

/**
 * Reads the short body of an objection.
 * @param event The request.
 * @returns The body, as text.
 */
async function readShortBody(event: RequestEvent): Promise<string> {
  // A body sent in pieces announces no length: it could not be refused before it is read.
  if (getRequestHeader(event, 'transfer-encoding')) throw createError({ status: 411, message: 'Length expected' })
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX_BODY) throw createError({ status: 413, message: 'Body too large' })
  return event.req.text()
}

/**
 * Records an objection, a second time when PostgreSQL gave up on the first because Arthur was changing an application of
 * the same person: a mail application does not ask again.
 * @param tokenHash The hash of the token.
 * @returns False when the token belongs to nobody.
 */
async function recordOnce(tokenHash: string): Promise<boolean> {
  try {
    return await recordObjection(tokenHash, hashedEmail)
  }
  catch (error) {
    if ((error as { cause?: { code?: string } }).cause?.code !== DEADLOCK) throw error
    return recordObjection(tokenHash, hashedEmail)
  }
}

/**
 * Makes the route that records an objection (Spec 22, “Law”), from the button of the page or from a mail application.
 * It answers the same to a token it knows, one already used and one that never existed. It asks for no origin: the token
 * is the proof, and a mail application has none to give.
 * @param language The language of the page to come back to.
 * @returns The handler to export.
 */
export const defineObjectionHandler = (language: 'fr' | 'en') => defineEventHandler((event): Promise<string> => withoutDetails(async () => {
  if (!isAreaOpen()) throw createError({ status: 404, message: 'Not found' })
  const body = await readShortBody(event)
  const isOneClick = ONE_CLICK.test(body)
  if (!isOneClick && !CONFIRMED.test(body)) throw createError({ status: 400, message: 'Confirmation expected' })
  // Without the address nor the browser: whoever objects leaves nothing behind but the hash of the e-mail address.
  if (await recordOnce(hashedObjectionToken(getRouterParam(event, 'token') ?? ''))) await insertAuditEntry({ action: 'contact.objected', result: 'ok' })
  // RFC 8058 forbids a redirection as the answer to a mail application.
  if (isOneClick) return 'OK'
  event.res.status = 303
  event.res.headers.set('location', `${language === 'en' ? '/en' : ''}/opposition/${OBJECTION_DONE}`)
  return ''
}))
