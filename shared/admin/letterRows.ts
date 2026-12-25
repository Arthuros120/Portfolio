import type { Language } from './contactRows'
import type { DOCUMENT_STYLES, LETTER_PARTS, LETTER_STATES } from './vocabulary'

// The cover letters as their screens receive them (Spec 26). Dates are ISO strings once received.

export type LetterState = typeof LETTER_STATES[number]
export type LetterPart = typeof LETTER_PARTS[number]
export type DocumentStyle = typeof DOCUMENT_STYLES[number]

/** The most characters of each field (Spec 26, “Data expected”); the fields and the routes read the same. */
export const LETTER_BOUNDS = { subject: 140, greeting: 120, paragraph: 1_500, closing: 300, blockLabel: 60 } as const

/** What is written in a letter. */
export interface LetterText {
  subject: string
  greeting: string
  /** One per part, in the order of `LETTER_PARTS`; an empty one is not printed, and a blank line starts a new one. */
  paragraphs: string[]
  closing: string
}

/** A line of the list. */
export interface LetterRow {
  id: string
  applicationId: string
  company: string
  jobTitle: string
  /** The name of the person it is addressed to. */
  contact: string | null
  language: Language
  style: DocumentStyle
  state: LetterState
  updatedAt: string
  exportedAt: string | null
  sentAt: string | null
}

/** One page of the list. */
export interface LetterList {
  rows: LetterRow[]
  /** What asks for the next page; null on the last one. */
  next: string | null
  /** How many letters the search finds, by state, whatever the state shown. */
  counts: Record<LetterState, number>
}

/** Everything about one letter. */
export interface LetterSheet extends Omit<LetterRow, 'contact'>, LetterText {
  contactId: string | null
  /** The lines of the address, as shown. */
  recipient: string[]
  /** The city and the day of the last export; empty before the first one. */
  placeAndDate: string
  draftedByModel: boolean
  reviewed: boolean
  createdAt: string
}

/** A base paragraph. */
export interface LetterBlock {
  id: string
  language: Language
  part: LetterPart
  label: string
  text: string
  /** Whether a new letter takes it for its part. */
  isDefault: boolean
}
