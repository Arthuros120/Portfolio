import { createHmac, timingSafeEqual } from 'node:crypto'
import { CODE_PERIOD, KEY_ALPHABET } from '../../shared/admin/passwordSignIn'

/**
 * Decodes a key of codes (base32, RFC 4648).
 * @param key Its letters.
 * @returns Its bytes.
 */
function keyBytes(key: string): Buffer {
  const bits = Array.from(key, letter => KEY_ALPHABET.indexOf(letter).toString(2).padStart(5, '0')).join('')
  return Buffer.from(bits.match(/.{8}/g)?.map(byte => Number.parseInt(byte, 2)) ?? [])
}

/**
 * Tells which period of thirty seconds a moment belongs to.
 * @param now The moment, in milliseconds.
 * @returns The number of the period since 1970.
 */
export const codeStep = (now: number): number => Math.floor(now / 1000 / CODE_PERIOD)

/**
 * Computes the code of a period (RFC 6238, with SHA-1 and six digits: the only values every app reads, Apple's included).
 * @param key The key.
 * @param step The number of the period.
 * @returns The six digits.
 */
export function codeAt(key: string, step: number): string {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const digest = createHmac('sha1', keyBytes(key)).update(counter).digest()
  const offset = digest.at(-1)! & 0x0F
  return String((digest.readUInt32BE(offset) & 0x7FFFFFFF) % 1_000_000).padStart(6, '0')
}

/**
 * Finds the period a code belongs to: the present one, or a neighbour, for a clock slightly off and the time to type.
 * @param key The key.
 * @param code The six digits received.
 * @param now The present moment, in milliseconds.
 * @returns The number of the period, or null for a wrong code.
 */
export function matchingStep(key: string, code: string, now = Date.now()): number | null {
  const present = codeStep(now)
  // The three are always computed: the time taken says nothing of the one that matched.
  const matches = [present, present - 1, present + 1].filter(step => timingSafeEqual(Buffer.from(codeAt(key, step)), Buffer.from(code.padEnd(6).slice(0, 6))))
  return matches[0] ?? null
}
