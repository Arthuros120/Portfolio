import { and, eq, isNull, lt } from 'drizzle-orm'
import { sessions } from '../database/schema'
import { useDatabase } from '../utils/database'

/** An open session, as the database holds it. */
export type Session = typeof sessions.$inferSelect

/**
 * Saves a new session.
 * @param session Its values.
 */
export async function insertSession(session: typeof sessions.$inferInsert): Promise<void> {
  await useDatabase().insert(sessions).values(session)
}

/**
 * Reads one session, open or not.
 * @param id The session's id.
 * @returns The session, or undefined.
 */
export async function sessionById(id: string): Promise<Session | undefined> {
  return (await useDatabase().select().from(sessions).where(eq(sessions.id, id)))[0]
}

/**
 * Changes the moments kept on a session.
 * @param id The session's id.
 * @param moments When it was last used, or when the passkey was last checked.
 */
export async function updateSession(id: string, moments: Partial<Pick<Session, 'lastSeenAt' | 'freshAt'>>): Promise<void> {
  await useDatabase().update(sessions).set(moments).where(eq(sessions.id, id))
}

/**
 * Marks the open sessions as revoked.
 * @param id The one to revoke; all of them when it is left out.
 */
export async function markRevoked(id?: string): Promise<void> {
  await useDatabase().update(sessions).set({ revokedAt: new Date() }).where(and(isNull(sessions.revokedAt), id === undefined ? undefined : eq(sessions.id, id)))
}

/**
 * Deletes the sessions that ended long ago.
 * @param before The moment they expired before.
 */
export async function deleteOldSessions(before: Date): Promise<void> {
  await useDatabase().delete(sessions).where(lt(sessions.expiresAt, before))
}
