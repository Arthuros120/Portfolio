import type { ApplicationRow, ApplicationStatus } from '#shared/admin/applicationRows'

/** The colour of each status (mockup V2, board AdminCandidatures). */
export const STATUS_LOOKS = { 'to-prepare': 'grey', 'sent': 'blue', 'answered': 'yellow', 'interview': 'dark', 'offer': 'yellow', 'closed': 'grey' } as const satisfies Record<ApplicationStatus, string>

/** How the screens translate and write dates; given, so that these sentences can be tested without a browser. */
export interface AdminWords {
  t: (key: string, values?: Record<string, string | number>, count?: number) => string
  /** “08/12”. */
  dayMonth: (date: string) => string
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
 * Says when and how an application left.
 * @param row The application.
 * @param words What translates and writes the dates.
 * @returns “06/12 · e-mail du site · 1 relance”, or “Pas encore”.
 */
export function sendingText(row: Pick<ApplicationRow, 'sentAt' | 'sentVia' | 'followUps'>, words: AdminWords): string {
  const { t, dayMonth } = words
  if (!row.sentAt) return t('admin.applications.notSent')
  return [
    dayMonth(row.sentAt),
    row.sentVia && t(`admin.applications.way.${row.sentVia}`),
    row.followUps > 0 && t('admin.applications.followUps', { count: row.followUps }, row.followUps),
  ].filter(Boolean).join(' · ')
}

/**
 * Says what comes next for an application; once closed, how it ended.
 * @param row The application.
 * @param words What translates and writes the dates.
 * @returns “Relancer · depuis le 15/12”, “Visio le 06/01 à 10:00”, “Sans réponse”.
 */
export function nextActionText(row: Pick<ApplicationRow, 'status' | 'outcome' | 'nextAction' | 'nextActionAt'>, words: AdminWords): string {
  const { t, dayMonth, time, daysAhead } = words
  if (row.outcome) return t(`admin.applications.outcome.${row.outcome}`)
  if (row.status === 'closed' || !row.nextAction) return t('admin.applications.noAction')
  if (!row.nextActionAt) return row.nextAction
  const days = daysAhead(row.nextActionAt)
  const values = { action: row.nextAction, day: dayMonth(row.nextActionAt), time: time(row.nextActionAt) }
  if (days < 0) return t('admin.applications.action.since', values)
  // Midnight is a day without an hour: an action rarely has one, an interview always does.
  const hasTime = values.time !== '00:00'
  if (days === 0) return t(`admin.applications.action.${hasTime ? 'todayAt' : 'today'}`, values)
  return t(`admin.applications.action.${hasTime ? 'dayAt' : 'day'}`, values)
}
