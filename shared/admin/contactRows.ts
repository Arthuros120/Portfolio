import type { ApplicationKind, ApplicationOutcome, ApplicationSheet, ApplicationStatus, EventType, InterviewFormat } from './applicationRows'
import type { DOCUMENT_STYLES, LANGUAGES, LETTER_STATES, MAIL_STATES, MAIL_TEMPLATES } from './vocabulary'

// The contacts as their screens receive them (Specs 21 and 22). Dates are ISO strings once received.

export type Language = typeof LANGUAGES[number]
export type MailTemplate = typeof MAIL_TEMPLATES[number]

/** The most characters of each field; the fields and the routes read the same. */
export const CONTACT_BOUNDS = { firstName: 80, lastName: 80, name: 160, email: 254, company: 120, role: 120, source: 300, notes: 5_000 } as const

/** Where the latest application of a contact stands; `none` for somebody met without one. */
export type ContactStatus = ApplicationStatus | 'none'

/** A line of the book. */
export interface ContactRow {
  id: string
  firstName: string
  lastName: string
  role: string | null
  company: string
  /** Those of the latest application; null without one. */
  status: ApplicationStatus | null
  outcome: ApplicationOutcome | null
  nextAction: string | null
  nextActionAt: string | null
  lastMail: MailTemplate | null
  lastMailAt: string | null
}

/** One page of the book. */
export interface ContactList {
  rows: ContactRow[]
  next: string | null
  /** How many contacts the search finds, by status, whatever the status shown. */
  counts: Record<ContactStatus, number>
}

/** An application of a contact. */
export interface ContactApplication extends Pick<ApplicationSheet, 'id' | 'jobTitle' | 'company' | 'status' | 'outcome' | 'sentVia' | 'sentAt' | 'nextAction' | 'nextActionAt'> {
  followUps: number
  lastFollowUpAt: string | null
  /** Its letter, if it has one. */
  letterId?: string | null
}

/** Everything a sheet shows about one person. */
export interface ContactSheet {
  id: string
  firstName: string
  lastName: string
  email: string
  company: string
  role: string | null
  language: Language
  source: string
  notes: string | null
  createdAt: string
  /** The day it is deleted without a new exchange. */
  deletedOn: string
  /** The latest first. */
  applications: ContactApplication[]
  mails: { id: string, template: MailTemplate, subject: string, sentAt: string }[]
  letters: { id: string, state: typeof LETTER_STATES[number], style: typeof DOCUMENT_STYLES[number], jobTitle: string, updatedAt: string }[]
}

/** Everything kept on a person, for the right of access (Spec 21, “Personal data”). */
export interface ContactExport {
  person: Omit<ContactSheet, 'id' | 'applications' | 'mails' | 'letters' | 'deletedOn'> & { updatedAt: string, lastContactAt: string | null }
  applications: { jobTitle: string, company: string, kind: ApplicationKind, status: ApplicationStatus, sentAt: string | null, isMain: boolean }[]
  steps: { type: EventType, happensAt: string, interviewFormat: InterviewFormat | null, note: string | null, jobTitle: string }[]
  mails: {
    template: MailTemplate
    language: Language
    subject: string
    html: string
    text: string
    cvFile: string | null
    state: typeof MAIL_STATES[number]
    providerMessageId: string | null
    error: string | null
    createdAt: string
    sentAt: string | null
  }[]
  letters: {
    recipient: string[]
    language: Language
    style: typeof DOCUMENT_STYLES[number]
    placeAndDate: string
    subject: string
    greeting: string
    paragraphs: string[]
    closing: string
    state: typeof LETTER_STATES[number]
    draftedByModel: boolean
    reviewed: boolean
    createdAt: string
    updatedAt: string
    exportedAt: string | null
    sentAt: string | null
  }[]
}
