import type { AuditAction, AuditResult } from './vocabulary'

// What the security screen receives (Spec 21). Dates are ISO strings once received.

/** A passkey, without its keys. */
export interface PasskeyRow {
  id: string
  /** The name Arthur gave it. */
  label: string
  createdAt: string
  /** Null until its first sign-in. */
  lastUsedAt: string | null
}

/** An open session. */
export interface SessionRow {
  /** A fingerprint of the session's id: the id itself never leaves the server. */
  id: string
  /** For example “Safari sur Mac”. */
  browser: string
  createdAt: string
  lastSeenAt: string
  expiresAt: string
  /** Whether it is the one that asks. */
  isCurrent: boolean
}

/** An entry of the audit log, without the fingerprint of its address. */
export interface AuditRow {
  id: string
  createdAt: string
  action: AuditAction
  target: string | null
  result: AuditResult
  browser: string | null
}

/** The last entries of the audit log, and how many addresses are never to be written to again. */
export interface AuditAnswer {
  entries: AuditRow[]
  objections: number
}

/** The most characters in the name of a passkey. */
export const PASSKEY_LABEL_LENGTH = 60
