import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { useRuntimeConfig } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { z } from 'zod'
import { KEY_LENGTH, PASSWORD_MAX_LENGTH } from '../../shared/admin/passwordSignIn'
import type { PasswordAnswer } from '../../shared/admin/passwordSignIn'
import { countRefusals, noteCodeUse, savedPasswordSignIn, takeCodeTry, WRONG_CODES_LIMIT } from '../repositories/passwordSignIn'
import type { PasswordSignIn } from '../repositories/passwordSignIn'
import { alertNewBrowser } from './alerts'
import { writeAudit } from './audit'
import { matchingStep } from './oneTimeCode'

/** What a sign-in by password sends. */
export const passwordAnswer = z.strictObject({ password: z.string().min(1).max(PASSWORD_MAX_LENGTH), code: z.string().regex(/^\d{6}$/) })

/** One hour, in milliseconds. */
const HOUR = 3_600_000

/** How many refusals an hour, from anywhere, before the next ones are refused without a look: it bounds what guessing costs. */
const REFUSALS_PER_HOUR = 100

/** How many checks an instance runs at once: each one takes 32 MB and a fifth of a second of work. */
const CHECKS_AT_ONCE = 4

/** The checks under way. */
let checksUnderWay = 0

/** The cost of a hash, one of those OWASP recommends: 32 MB of memory, which the container can spare. */
const SCRYPT = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 2 ** 20 }

/** The lengths of what is sealed, in bytes: the random value of AES-GCM and its proof. */
const VALUE_LENGTH = 12
const PROOF_LENGTH = 16

/** What is kept of the password, and the key of the codes. */
interface Secrets { salt: string, hash: string, key: string }

/** The two moments a password is checked: the sign-in and the fresh sign-in. */
type PasswordCheck = 'password.opened' | 'password.confirmed'

/** Compared with when nothing is set up, so that the answer takes the same time. */
const NOBODY: Secrets = { salt: randomBytes(16).toString('base64url'), hash: randomBytes(32).toString('base64url'), key: 'A'.repeat(KEY_LENGTH) }

/**
 * Hashes a password.
 * @param password The password; the same accent typed on two keyboards can be written two ways, hence the normal form.
 * @param salt Its random salt.
 * @returns The hash.
 */
function hashPassword(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password.normalize('NFKC'), salt, 32, SCRYPT, (error, hash) => error ? reject(error) : resolve(hash)))
}

/**
 * The key that seals the secrets: made from the secret of the site, which is not in the database. A copy of the database
 * alone gives neither a hash to attack nor a key of codes.
 * @returns The key.
 */
const sealingKey = (): Buffer => Buffer.from(hkdfSync('sha256', useRuntimeConfig().appSecret, '', 'password-sign-in', 32))

/**
 * Prepares a password and its key of codes for the database.
 * @param password The password.
 * @param key The key of the codes.
 * @returns The password's hash and the key, encrypted together (AES-256-GCM).
 */
export async function sealPassword(password: string, key: string): Promise<string> {
  const salt = randomBytes(16).toString('base64url')
  const secrets: Secrets = { salt, hash: (await hashPassword(password, salt)).toString('base64url'), key }
  const value = randomBytes(VALUE_LENGTH)
  const cipher = createCipheriv('aes-256-gcm', sealingKey(), value)
  const text = Buffer.concat([cipher.update(JSON.stringify(secrets), 'utf8'), cipher.final()])
  return Buffer.concat([value, cipher.getAuthTag(), text]).toString('base64url')
}

/**
 * Opens what `sealPassword` made.
 * @param sealed The encrypted text.
 * @returns The secrets, or null when the secret of the site changed since.
 */
function openSeal(sealed: string): Secrets | null {
  const bytes = Buffer.from(sealed, 'base64url')
  try {
    const decipher = createDecipheriv('aes-256-gcm', sealingKey(), bytes.subarray(0, VALUE_LENGTH), { authTagLength: PROOF_LENGTH })
    decipher.setAuthTag(bytes.subarray(VALUE_LENGTH, VALUE_LENGTH + PROOF_LENGTH))
    return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(VALUE_LENGTH + PROOF_LENGTH)), decipher.final()]).toString('utf8')) as Secrets
  }
  catch {
    return null
  }
}

/**
 * Tells whether the password and code can no longer sign anybody in, and must be set up again.
 * @param saved The row.
 * @returns True after ten wrong codes in a row, or once the secret of the site changed.
 */
export const isPasswordClosed = (saved: PasswordSignIn): boolean => saved.wrongCodes >= WRONG_CODES_LIMIT || openSeal(saved.sealed) === null

/**
 * Checks a password and its code together (Spec 21, “Password and code”), and writes the audit log. The caller answers
 * the same way to every refusal; only the log tells a wrong code after the right password, which is worth an alarm.
 * @param event The request.
 * @param action What the audit log records.
 * @param answer The password and the code.
 * @returns Whether both are right.
 */
export async function checkPassword(event: RequestEvent, action: PasswordCheck, answer: PasswordAnswer): Promise<boolean> {
  // Many requests at the same moment would all pass the count below, which only sees the ones that ended.
  if (checksUnderWay >= CHECKS_AT_ONCE) return false
  checksUnderWay++
  try {
    return await compareAnswer(event, action, answer)
  }
  finally {
    checksUnderWay--
  }
}

/**
 * Compares a password and its code with what is saved.
 * @param event The request.
 * @param action What the audit log records.
 * @param answer The password and the code.
 * @returns Whether both are right.
 */
async function compareAnswer(event: RequestEvent, action: PasswordCheck, answer: PasswordAnswer): Promise<boolean> {
  // Nothing is written then: the log itself must not grow without end. The wrong codes count too, or the lock would tell
  // that a password was right.
  if (await countRefusals([action, 'password.code-refused'], new Date(Date.now() - HOUR)) >= REFUSALS_PER_HOUR) return false
  const saved = await savedPasswordSignIn()
  const opened = saved ? openSeal(saved.sealed) : null
  const secrets = opened ?? NOBODY
  const hash = await hashPassword(answer.password, secrets.salt)
  const isPasswordRight = timingSafeEqual(hash, Buffer.from(secrets.hash, 'base64url')) && opened !== null
  const step = matchingStep(secrets.key, answer.code)
  const hasTry = await takeCodeTry(saved?.id ?? '00000000-0000-0000-0000-000000000000', isPasswordRight)
  const isRight = hasTry && step !== null && await noteCodeUse(saved!.id, step)
  if (isRight && action === 'password.opened') await alertNewBrowser(event)
  await writeAudit(event, isPasswordRight && !isRight ? 'password.code-refused' : action, undefined, isRight ? 'ok' : 'refused')
  return isRight
}
