import { createHmac } from 'node:crypto'
import { useRuntimeConfig } from 'nuxt/server'
import { hasSuppression, insertSuppression } from '../repositories/suppressions'

/**
 * Writes an address as the list of objections keeps it. Keyed, since a plain hash is reversed by trying known addresses.
 * @param email The address, in any case.
 * @returns The keyed hash, in hexadecimal.
 */
export const hashedEmail = (email: string) => createHmac('sha256', useRuntimeConfig().suppressionKey).update(email.trim().toLowerCase()).digest('hex')

/**
 * Tells whether somebody objected: never to be written to, nor added, again (Spec 21).
 * @param email The address.
 * @returns Whether it is on the list.
 */
export const isSuppressed = (email: string): Promise<boolean> => hasSuppression(hashedEmail(email))

/**
 * Keeps an objection, without the address.
 * @param email The address.
 * @returns Once it is kept.
 */
export const suppress = (email: string): Promise<void> => insertSuppression(hashedEmail(email))
