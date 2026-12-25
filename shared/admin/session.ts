/** How long a session lasts without a request, in milliseconds (Spec 21): the server ends it, the menu says it. */
export const SESSION_IDLE_LENGTH = 2 * 60 * 60_000

/** What the screens know of the open session; its id stays on the server. Dates are ISO strings once received. */
export interface OpenSession {
  /** For example “Safari sur Mac”. */
  browser: string
  createdAt: string
  expiresAt: string
  /** Whether the passkey was checked in the last five minutes. */
  isFresh: boolean
}

/** The counts of the side menu. */
export interface MenuCounts {
  applications: number
  contacts: number
  letters: number
}
