import { createHash, createHmac } from 'node:crypto'
import { useRuntimeConfig } from 'nuxt/server'

/**
 * Writes a token as the database keeps it, so that a leaked database gives no working link.
 * @param token The token of an objection link.
 * @returns Its hash, in hexadecimal.
 */
export const hashedObjectionToken = (token: string): string => createHash('sha256').update(token).digest('hex')

/**
 * Computes the token of a person's objection link (Spec 22). It comes from a secret key and is not drawn at random: the
 * database keeps only its hash, written with the sending, and every e-mail to the same person carries the same working link.
 * @param contactId The contact's id.
 * @returns The token, 256 bits that say nothing of the person.
 */
export const objectionTokenOf = (contactId: string): string =>
  createHmac('sha256', useRuntimeConfig().suppressionKey).update(`objection:${contactId}`).digest('base64url')
