import { createError } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { deleteOldChallenges, insertChallenge, removeChallenge } from '../repositories/challenges'

/** How long a challenge can be answered, in milliseconds. */
export const CHALLENGE_LENGTH = 5 * 60_000

/**
 * Keeps the challenge of an attempt, and forgets those nobody answered in time.
 * @param _event The request.
 * @param challenge The random challenge sent to the browser.
 * @param attemptId The attempt it belongs to.
 */
export async function storeChallenge(_event: RequestEvent, challenge: string, attemptId: string): Promise<void> {
  await deleteOldChallenges(new Date(Date.now() - CHALLENGE_LENGTH))
  await insertChallenge(attemptId, challenge)
}

/**
 * Takes the challenge of an attempt: it can be answered once, and for five minutes.
 * @param _event The request.
 * @param attemptId The attempt.
 * @returns The challenge.
 */
export async function takeChallenge(_event: RequestEvent, attemptId: string): Promise<string> {
  const row = await removeChallenge(attemptId)
  if (!row || Date.now() - row.createdAt.getTime() > CHALLENGE_LENGTH) throw createError({ status: 400, message: 'Unknown attempt' })
  return row.challenge
}
