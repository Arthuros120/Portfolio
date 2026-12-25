import { and, desc, eq, gt, isNull, lt } from 'drizzle-orm'
import { sessions } from '../database/schema'
import { useDatabase } from '../utils/database'

/** An open session, as the database holds it. */
export type Session = typeof sessions.$inferSelect

/** What the security screen says of a session. */
export type ListedSession = Pick<Session, 'id' | 'browser' | 'createdAt' | 'lastSeenAt' | 'expiresAt'>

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
 * Lists the open sessions, the last opened first.
 * @param usedAfter The moment since which an open session was used.
 * @returns The sessions neither revoked, nor too old, nor idle for too long.
 */
export async function listOpenSessions(usedAfter: Date): Promise<ListedSession[]> {
  return useDatabase()
    .select({ id: sessions.id, browser: sessions.browser, createdAt: sessions.createdAt, lastSeenAt: sessions.lastSeenAt, expiresAt: sessions.expiresAt })
    .from(sessions)
    .where(and(isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date()), gt(sessions.lastSeenAt, usedAfter)))
    .orderBy(desc(sessions.createdAt))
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
 * Deletes the sessions that expired.
 * @param before The moment they expired before.
 * @returns How many were.
 */
export async function deleteOldSessions(before: Date): Promise<number> {
  const { rowCount } = await useDatabase().delete(sessions).where(lt(sessions.expiresAt, before))
  return rowCount ?? 0
}
