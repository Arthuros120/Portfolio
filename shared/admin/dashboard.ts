import type { ApplicationStatus, EventType, InterviewFormat, SendingWay } from './applicationRows'

// The dashboard as its screen receives it (Spec 28). Dates are ISO strings once received.

/** How many lines each list shows; the applications have the others. */
export const DASHBOARD_LINES = 10

/** An application that waits for a follow-up, or to be closed. */
export interface FollowUpRow {
  id: string
  jobTitle: string
  company: string
  sentVia: SendingWay | null
  /** The main contact. */
  contact: string | null
  followUps: number
  /** The day it was sent, or followed up. */
  since: string
  isClosing: boolean
}

/** An answer to handle, or an interview. */
export interface AnswerRow {
  id: string
  jobTitle: string
  company: string
  status: ApplicationStatus
  nextAction: string | null
  /** The next interview, otherwise the last answer, proposal or interview; null when none was noted. */
  step: { type: Extract<EventType, 'answered' | 'offer' | 'interview'>, date: string, format: InterviewFormat | null, contact: string | null } | null
}

/** What the applications ask for today. */
export interface Dashboard {
  /** The oldest first. */
  followUps: { total: number, rows: FollowUpRow[] }
  /** By date. */
  answers: { total: number, rows: AnswerRow[] }
  counts: Record<ApplicationStatus, number>
  mailsToday: number
  /** The CVs of the running version (Spec 23): the day they were printed, null when it was built without them. */
  cvs: { builtOn: string | null, files: number }
  /** What the retention deletes before the end of the month (Spec 21). */
  leaving: { contacts: { id: string, name: string }[], moreContacts: number, applications: number, letters: number }
  /** Whether the nightly purge has not succeeded for two days. */
  isPurgeLate: boolean
  /** How many people objected. */
  objections: number
}
