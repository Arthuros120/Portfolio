import type { CvFileId } from '../cv/files'
import type { APPLICATION_KINDS, APPLICATION_OUTCOMES, APPLICATION_STATUSES, CONTRACTS, DOCUMENT_STYLES, EVENT_TYPES, INTERVIEW_FORMATS, LETTER_STATES, SENDING_WAYS } from './vocabulary'

// The applications as their screens receive them (Spec 28). Dates are ISO strings once received.

export type ApplicationStatus = typeof APPLICATION_STATUSES[number]
export type ApplicationOutcome = typeof APPLICATION_OUTCOMES[number]
export type Contract = typeof CONTRACTS[number]
export type SendingWay = typeof SENDING_WAYS[number]
export type ApplicationKind = typeof APPLICATION_KINDS[number]
export type EventType = typeof EVENT_TYPES[number]
export type InterviewFormat = typeof INTERVIEW_FORMATS[number]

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

/** A person of an application. */
export interface ApplicationPerson { id: string, name: string, role: string | null, isMain: boolean }

/** A step of the trail. */
export interface ApplicationStep {
  id: string
  type: EventType
  happensAt: string
  /** The new status, when the step changed it. */
  status: ApplicationStatus | null
  interviewFormat: InterviewFormat | null
  /** The name of the person it is about. */
  contact: string | null
  note: string | null
  /** An e-mail sent from the area made it. */
  isByMail: boolean
  /** That e-mail. */
  mailId?: string | null
}

/** Everything about one application. */
export interface ApplicationSheet extends Omit<ApplicationRow, 'contact' | 'followUps'> {
  kind: ApplicationKind
  offerReference: string | null
  offerUrl: string | null
  offerSource: string | null
  offerText: string | null
  cvFile: CvFileId | null
  /** The day of the build that made the CV. */
  cvBuiltOn: string | null
  notes: string | null
  createdAt: string
  /** The main one first. */
  people: ApplicationPerson[]
  /** The newest first. */
  steps: ApplicationStep[]
  letter: { id: string, state: typeof LETTER_STATES[number], style: typeof DOCUMENT_STYLES[number], updatedAt: string } | null
}
