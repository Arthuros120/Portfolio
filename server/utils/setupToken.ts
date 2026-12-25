import { createHash, timingSafeEqual } from 'node:crypto'
import { createError, useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { isSetupTokenUsed } from '../repositories/passkeys'
import { isAreaOpen } from './areaRequest'
import { writeAudit } from './audit'

/** The shortest setup token accepted: 32 random bytes in base64url. */
const TOKEN_LENGTH = 43

/**
 * The hash under which a token is compared and kept: always 32 bytes, whatever was sent.
 * @param token The token.
 * @returns Its SHA-256 hash. The token is random, so its hash needs no key.
 */
const hashOf = (token: string): Buffer => createHash('sha256').update(token).digest()

/**
 * Whether the first passkey, or the one of a recovery, can be registered: a setup token is set and was never used.
 * @returns False once a passkey is saved, even while the secret is still set.
 */
export async function isSetupOpen(): Promise<boolean> {
  const { adminSetupToken } = useRuntimeConfig()
  if (!isAreaOpen() || adminSetupToken.length < TOKEN_LENGTH) return false
  return !await isSetupTokenUsed(hashOf(adminSetupToken).toString('hex'))
}

/**
 * Checks the setup token a request carries (Spec 21, flow 1). Answers 404 when no setup is expected.
 * @param event The request.
 * @param token The token typed on the setup screen.
 * @returns The hash to keep as used once the passkey is saved.
 */
export async function requireSetupToken(event: RequestEvent, token: string): Promise<string> {
  if (!await isSetupOpen()) throw createError({ status: 404, message: 'Not found' })
  const hash = hashOf(token)
  if (!timingSafeEqual(hash, hashOf(useRuntimeConfig().adminSetupToken))) {
    await writeAudit(event, 'setup.used', undefined, 'refused')
    throw createError({ status: 401, message: 'Unauthorized' })
  }
  return hash.toString('hex')
}
