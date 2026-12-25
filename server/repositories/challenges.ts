import { eq, lt } from 'drizzle-orm'
import { authChallenges } from '../database/schema'
import { useDatabase } from '../utils/database'

/**
 * Saves the challenge of an attempt.
 * @param attemptId The attempt.
 * @param challenge The random challenge sent to the browser.
 */
export async function insertChallenge(attemptId: string, challenge: string): Promise<void> {
  await useDatabase().insert(authChallenges).values({ attemptId, challenge })
}

/**
 * Reads and deletes a challenge in one command, so an answer sent twice, even at the same moment, finds it once.
 * @param attemptId The attempt.
 * @returns The challenge and its date, or undefined.
 */
export async function removeChallenge(attemptId: string): Promise<typeof authChallenges.$inferSelect | undefined> {
  return (await useDatabase().delete(authChallenges).where(eq(authChallenges.attemptId, attemptId)).returning())[0]
}

/**
 * Deletes the challenges nobody answered.
 * @param before The moment they were created before.
 * @returns How many were.
 */
export async function deleteOldChallenges(before: Date): Promise<number> {
  const { rowCount } = await useDatabase().delete(authChallenges).where(lt(authChallenges.createdAt, before))
  return rowCount ?? 0
}
