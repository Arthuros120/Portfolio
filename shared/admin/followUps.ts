import type { ApplicationStatus } from './applicationRows'

/** The days without an answer after which a follow-up is proposed, then the closing (Spec 28). */
export const FOLLOW_UP_DAYS = 7

/** The most follow-ups of an application (Spec 22). */
export const MOST_FOLLOW_UPS = 2

/** What the rule reads of an application. */
export interface FollowedApplication {
  status: ApplicationStatus
  sentAt: Date | string | null
  followUps: number
  /** The date of the last one. */
  lastFollowUpAt?: Date | string | null
}

const parisDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', dateStyle: 'short' })

/**
 * Numbers the days of the calendar in Paris, whatever the clock of the machine: a change of clocks loses none.
 * @param date A moment.
 * @returns The number of its day.
 */
const dayNumber = (date: Date | string) => Date.parse(parisDay.format(new Date(date))) / 86_400_000

/**
 * Says what an application without an answer waits for: a follow-up seven days after it was sent, or after the first
 * follow-up; after the second, the proposal to close it.
 * @param application The application.
 * @param now The moment it is asked.
 * @returns What to propose. Nothing is ever sent nor closed by itself.
 */
export function followUpState(application: FollowedApplication, now: Date): 'none' | 'due' | 'propose-closing' {
  const { status, sentAt, followUps, lastFollowUpAt } = application
  if (status !== 'sent' || !sentAt) return 'none'
  if (dayNumber(now) - dayNumber(lastFollowUpAt ?? sentAt) < FOLLOW_UP_DAYS) return 'none'
  return followUps < MOST_FOLLOW_UPS ? 'due' : 'propose-closing'
}
