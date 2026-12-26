import type { ApplicationRow, ApplicationStatus } from '#shared/admin/applicationRows'

/** The colour of each status (mockup V2, board AdminCandidatures). */
export const STATUS_LOOKS = { 'to-prepare': 'grey', 'sent': 'blue', 'answered': 'yellow', 'interview': 'dark', 'offer': 'yellow', 'closed': 'grey' } as const satisfies Record<ApplicationStatus, string>

/** How the screens translate and write dates; given, so that these sentences can be tested without a browser. */
export interface AdminWords {
  t: (key: string, values?: Record<string, string | number>, count?: number) => string
  /** “08/12”. */
  dayMonth: (date: string) => string
  /** “08/12/2026”. */
  day: (date: string) => string
  /** “08/12/2026 à 09:12”, the day alone at midnight. */
  full: (date: string) => string
  /** “10:00”. */
  time: (date: string) => string
  /** Whole days from today, negative in the past. */
  daysAhead: (date: string) => number
}

/**
 * Says what a position is, under its title.
 * @param row The application.
 * @param words What translates.
 * @returns “Entreprise A · Nantes · CDI”.
 */
export function positionText(row: Pick<ApplicationRow, 'company' | 'place' | 'contract'>, words: AdminWords): string {
  const { t } = words
  return [row.company, row.place, row.contract && t(`admin.applications.contract.${row.contract}`)].filter(Boolean).join(' · ')
}

/**
 * Says what comes next for an application; once closed, how it ended.
 * @param row The application.
 * @param words What translates and writes the dates.
 * @returns “Relancer · depuis le 15/12”, “Visio le 06/01 à 10:00”, “Sans réponse”.
 */
export function nextActionText(row: Pick<ApplicationRow, 'status' | 'outcome' | 'nextAction' | 'nextActionAt'>, words: AdminWords): string {
  const { t } = words
  if (row.outcome) return t(`admin.applications.outcome.${row.outcome}`)
  if (row.status === 'closed' || !row.nextAction) return t('admin.applications.noAction')
  return datedActionText(row.nextAction, row.nextActionAt, words.dayMonth, 'admin.applications.action', words)
}

/**
 * Says an action with its date.
 * @param action The action.
 * @param date Its date, if it has one.
 * @param writeDay What writes the day: without its year in the list, in full on the sheet.
 * @param texts Where its texts are.
 * @param words What translates and writes the dates.
 * @returns “Relancer · depuis le 15/12”.
 */
export function datedActionText(action: string, date: string | null, writeDay: (date: string) => string, texts: string, words: AdminWords): string {
  const { t, time, daysAhead } = words
  if (!date) return action
  const days = daysAhead(date)
  const values = { action, day: writeDay(date), time: time(date) }
  if (days < 0) return t(`${texts}.since`, values)
  // Midnight is a day without an hour: an action rarely has one, an interview always does.
  const hasTime = values.time !== '00:00'
  if (days === 0) return t(`${texts}.${hasTime ? 'todayAt' : 'today'}`, values)
  return t(`${texts}.${hasTime ? 'dayAt' : 'day'}`, values)
}

/** How pressing an application is, in the order of the list (Spec 28, “The list”). */
export const URGENCIES = ['now', 'later', 'whenever', 'closed'] as const
export type Urgency = typeof URGENCIES[number]

/**
 * Says how pressing an application is. The list comes sorted the same way, so its groups never mix.
 * @param row The application.
 * @param daysAhead What counts the whole days from today.
 * @returns `now` when its action is due today or late, `later` when it has a day to come, `whenever` when it has none.
 */
export function urgencyOf(row: Pick<ApplicationRow, 'status' | 'nextActionAt'>, daysAhead: AdminWords['daysAhead']): Urgency {
  if (row.status === 'closed') return 'closed'
  if (!row.nextActionAt) return 'whenever'
  return daysAhead(row.nextActionAt) <= 0 ? 'now' : 'later'
}

/**
 * Says the action of an application and its day apart, for the two lines of the list.
 * @param row The application.
 * @param words What translates and writes the dates.
 * @returns “Relancer” and “depuis le 15/12”; how it ended once closed; no day when the action has none.
 */
export function nextActionParts(row: Pick<ApplicationRow, 'status' | 'outcome' | 'nextAction' | 'nextActionAt'>, words: AdminWords): { action: string, when: string, isLate: boolean } {
  const { t, dayMonth, time, daysAhead } = words
  if (row.outcome) return { action: t(`admin.applications.outcome.${row.outcome}`), when: '', isLate: false }
  if (row.status === 'closed' || !row.nextAction) return { action: t('admin.applications.noAction'), when: '', isLate: false }
  if (!row.nextActionAt) return { action: row.nextAction, when: '', isLate: false }
  const days = daysAhead(row.nextActionAt)
  const values = { day: dayMonth(row.nextActionAt), time: time(row.nextActionAt) }
  // Midnight is a day without an hour: an action rarely has one, an interview always does.
  const hasTime = values.time !== '00:00'
  const key = days < 0 ? 'since' : `${days === 0 ? 'today' : 'day'}${hasTime ? 'At' : ''}`
  return { action: row.nextAction, when: t(`admin.applications.when.${key}`, values), isLate: days < 0 }
}

/**
 * Says how an application left, under the day it did.
 * @param row The application.
 * @param words What translates.
 * @returns “e-mail du site · 1 relance”.
 */
export function sendingDetails(row: Pick<ApplicationRow, 'sentVia' | 'followUps'>, words: AdminWords): string {
  const { t } = words
  return [row.sentVia && t(`admin.applications.way.${row.sentVia}`), row.followUps > 0 && t('admin.applications.followUps', { count: row.followUps }, row.followUps)].filter(Boolean).join(' · ')
}
