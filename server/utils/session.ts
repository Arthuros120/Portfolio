import { createHash, randomBytes } from 'node:crypto'
import { createError, getCookie, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { SESSION_IDLE_LENGTH } from '../../shared/admin/session'
import { deleteOldSessions, insertSession, listOpenSessions, markRevoked, sessionById, updateSession } from '../repositories/sessions'
import type { ListedSession, Session } from '../repositories/sessions'
import { browserLabel, hashedAddress } from './clientAddress'

/** One minute, in milliseconds. */
const MINUTE = 60_000

/** How long a session lasts, whatever is done with it. */
const SESSION_LENGTH = 12 * 60 * MINUTE

/** How long a passkey check allows the sensitive actions. */
const FRESH_LENGTH = 5 * MINUTE

/** How long an ended session stays in the table. */
const KEPT_LENGTH = 30 * 24 * 60 * MINUTE

/**
 * Opens a session after a passkey check: a new row under a new random id, and the sealed cookie that names it.
 * @param event The request.
 * @param passkeyId The passkey that was checked.
 */
export async function createSession(event: RequestEvent, passkeyId: string): Promise<void> {
  const now = Date.now()
  const id = randomBytes(32).toString('base64url')
  await deleteOldSessions(new Date(now - KEPT_LENGTH))
  await insertSession({ id, passkeyId, expiresAt: new Date(now + SESSION_LENGTH), browser: browserLabel(event), ipHash: hashedAddress(event) })
  await replaceUserSession(event, { user: { sessionId: id } })
}

/**
 * Finds the session of a request, and notes that it was used. Both limits are read from the row: the lifetime of the
 * cookie would start again each time it is written.
 * @param event The request.
 * @returns The session, or null when there is none, or when it is revoked, too old or idle for too long.
 */
export async function findSession(event: RequestEvent): Promise<Session | null> {
  // Reading a session that does not exist would send an empty cookie to a visitor who never signed in.
  if (!getCookie(event, useRuntimeConfig().session.name ?? '')) return null
  const id = (await getUserSession(event)).user?.sessionId
  const session = id ? await sessionById(id) : undefined
  const now = Date.now()
  const isOpen = session && !session.revokedAt && session.expiresAt.getTime() > now && now - session.lastSeenAt.getTime() < SESSION_IDLE_LENGTH
  if (!isOpen) {
    await clearUserSession(event)
    return null
  }
  if (now - session.lastSeenAt.getTime() > MINUTE) await updateSession(session.id, { lastSeenAt: new Date(now) })
  return session
}

/**
 * Refuses a request without an open session.
 * @param event The request.
 * @returns The session.
 */
export async function requireSession(event: RequestEvent): Promise<Session> {
  const session = await findSession(event)
  if (!session) throw createError({ status: 401, message: 'Unauthorized' })
  return session
}

/**
 * Whether the passkey was checked recently enough for a sensitive action (Spec 21, “Session”).
 * @param session The session.
 * @returns True for five minutes after a check.
 */
export function isFresh(session: Session): boolean {
  return Date.now() - session.freshAt.getTime() < FRESH_LENGTH
}

/**
 * Refuses a sensitive action when the passkey was not checked in the last five minutes.
 * @param event The request.
 * @returns The session.
 */
export async function requireFreshSession(event: RequestEvent): Promise<Session> {
  const session = await requireSession(event)
  // The reason lets the screen ask for the passkey, then send the request again.
  if (!isFresh(session)) throw createError({ status: 403, message: 'Fresh sign-in required', data: { reason: 'fresh-sign-in' } })
  return session
}

/**
 * Notes that the passkey was just checked again.
 * @param id The session's id.
 */
export async function refreshSession(id: string): Promise<void> {
  await updateSession(id, { freshAt: new Date() })
}

/**
 * Names a session in the browser. The id stays on the server: it is what the sealed cookie holds.
 * @param id The session's id.
 * @returns Its fingerprint; the id is random, so it cannot be found back.
 */
export function sessionFingerprint(id: string): string {
  return createHash('sha256').update(id).digest('hex')
}

/**
 * Lists the sessions that a request could still use, under the same limits as `findSession`.
 * @returns The sessions.
 */
export async function openSessions(): Promise<ListedSession[]> {
  return listOpenSessions(new Date(Date.now() - SESSION_IDLE_LENGTH))
}

/**
 * Ends one session.
 * @param id The session's id.
 */
export async function revokeSession(id: string): Promise<void> {
  await markRevoked(id)
}

/** Ends every session. */
export async function revokeAllSessions(): Promise<void> {
  await markRevoked()
}
