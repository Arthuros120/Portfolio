// The second way to sign in: a password and a six-digit code (Spec 21, “Password and code”).

/** The shortest password accepted. Length is the only rule: Safari proposes twenty characters, a sentence works too. */
export const PASSWORD_MIN_LENGTH = 14

/** The longest password accepted, so that hashing it stays bounded. */
export const PASSWORD_MAX_LENGTH = 128

/** The account's name in the password manager; the only account of the area. */
export const ACCOUNT_NAME = 'arthur'

/** How long a code is shown, in seconds: the value every app assumes. */
export const CODE_PERIOD = 30

/** The letters of a key of codes (base32, RFC 4648). */
export const KEY_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

/** How many letters a key has: 160 bits, the length RFC 4226 recommends. */
export const KEY_LENGTH = 32

/** What a sign-in by password sends. */
export interface PasswordAnswer {
  password: string
  /** The six digits shown by the app that holds the key. */
  code: string
}

/** What the setup of this way sends. */
export interface NewPassword extends PasswordAnswer {
  /** The key the codes are made from. */
  key: string
}

/** What the security screen receives; `saved` is null while this way is not set up. */
export interface PasswordStatus {
  saved: {
    createdAt: string
    lastUsedAt: string | null
    /** Ten wrong codes after the right password, or a key of the site that changed: it must be set up again. */
    isClosed: boolean
  } | null
}

/**
 * Makes a new key of codes.
 * @returns Its 32 letters, from the random generator of the browser.
 */
export function newCodeKey(): string {
  // Thirty-two letters divide 256 evenly, so no letter is likelier than another.
  return Array.from(crypto.getRandomValues(new Uint8Array(KEY_LENGTH)), byte => KEY_ALPHABET[byte % KEY_ALPHABET.length]).join('')
}

/**
 * Writes the address that hands a key to the app that shows the codes, Apple's Passwords for example.
 * @param key The key.
 * @param site The site's domain: the app ties the codes to the password saved for it.
 * @returns The `otpauth://` address.
 */
export function codeKeyAddress(key: string, site: string): string {
  return `otpauth://totp/${encodeURIComponent(site)}:${ACCOUNT_NAME}?secret=${key}&issuer=${encodeURIComponent(site)}&algorithm=SHA1&digits=6&period=${CODE_PERIOD}`
}
