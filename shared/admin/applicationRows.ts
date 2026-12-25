import type { APPLICATION_OUTCOMES, APPLICATION_STATUSES, CONTRACTS, SENDING_WAYS } from './vocabulary'

// The applications as their screens receive them (Spec 28). Dates are ISO strings once received.

export type ApplicationStatus = typeof APPLICATION_STATUSES[number]
export type ApplicationOutcome = typeof APPLICATION_OUTCOMES[number]
export type Contract = typeof CONTRACTS[number]
export type SendingWay = typeof SENDING_WAYS[number]

/** The most characters of each field (Spec 28, “Data expected”); the fields and the routes read the same. */
export const APPLICATION_BOUNDS = {
  jobTitle: 120, company: 120, place: 120, offerReference: 120, offerUrl: 500, offerSource: 200, offerText: 20_000, nextAction: 140, notes: 5_000,
} as const

/** A line of the list. */
export interface ApplicationRow {
  id: string
  jobTitle: string
  company: string
  place: string | null
  contract: Contract | null
  status: ApplicationStatus
  /** How it ended, once closed. */
  outcome: ApplicationOutcome | null
  sentVia: SendingWay | null
  sentAt: string | null
  followUps: number
  /** The name of the main contact. */
  contact: string | null
  nextAction: string | null
  nextActionAt: string | null
}

/** One page of the list. */
export interface ApplicationList {
  rows: ApplicationRow[]
  /** What asks for the next page; null on the last one. */
  next: string | null
  /** How many applications the search finds, by status, whatever the status shown. */
  counts: Record<ApplicationStatus, number>
}
