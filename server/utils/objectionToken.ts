import { createHash, createHmac } from 'node:crypto'
import { useRuntimeConfig } from 'nuxt/server'
import { setObjectionTokenHash } from '../repositories/objections'

/**
 * Writes a token as the database keeps it, so that a leaked database gives no working link.
 * @param token The token of an objection link.
 * @returns Its hash, in hexadecimal.
 */
export const hashedObjectionToken = (token: string): string => createHash('sha256').update(token).digest('hex')

/**
 * Gives the token of a person's objection link (Spec 22). It is computed with a secret key and not drawn at random: the
 * database keeps only its hash, and every e-mail to the same person must still carry the same working link.
 * @param contactId The contact's id.
 * @returns The token, 256 bits that say nothing of the person.
 */
export async function giveObjectionToken(contactId: string): Promise<string> {
  const token = createHmac('sha256', useRuntimeConfig().suppressionKey).update(`objection:${contactId}`).digest('base64url')
  // Deleted in the meantime, maybe because that person objected: an e-mail must not leave.
  if (!await setObjectionTokenHash(contactId, hashedObjectionToken(token))) throw new Error('No such contact')
  return token
}
