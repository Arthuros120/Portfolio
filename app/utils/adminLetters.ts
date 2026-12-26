import type { LetterBlock, LetterRow, LetterState } from '#shared/admin/letterRows'
import type { AdminWords } from './adminApplications'

/** The colour of each state (mockup V2, board AdminLettres). */
export const LETTER_LOOKS = { draft: 'grey', exported: 'blue', sent: 'dark' } as const satisfies Record<LetterState, string>

/** What the dialog of a base paragraph is opened on: one of them, or the start of a new one. */
export type LetterBlockDraft = Partial<LetterBlock> & Pick<LetterBlock, 'language' | 'part' | 'isDefault'>

/**
 * Says what happened last to a letter, in its state.
 * @param row The letter.
 * @param words What translates and writes the dates.
 * @returns “Modifiée à 09:20” today, “Exportée le 19/12” another day.
 */
export function lastGestureText(row: Pick<LetterRow, 'state' | 'updatedAt' | 'exportedAt' | 'sentAt'>, words: AdminWords): string {
  const { t, time, dayMonth, daysAhead } = words
  const date = { draft: row.updatedAt, exported: row.exportedAt, sent: row.sentAt }[row.state] ?? row.updatedAt
  // Midnight is a day without an hour: the day he says a letter was sent has none.
  const isToday = daysAhead(date) === 0 && time(date) !== '00:00'
  return t(`admin.letters.last.${row.state}${isToday ? 'Today' : ''}`, { time: time(date), day: dayMonth(date) })
}

/**
 * Says why a letter was not created.
 * @param error What the request threw.
 * @param t What translates.
 * @returns The sentence.
 */
export const letterFailure = (error: unknown, t: (key: string) => string): string =>
  t(`admin.letters.choosing.${(error as { status?: number }).status === 409 ? 'taken' : 'failure'}`)

/**
 * Says when a letter was last saved, or what became of it.
 * @param standing Where the letter stands.
 * @param words What translates and writes the dates.
 * @returns “Enregistrée à 09:20”, or its last gesture once it left.
 */
export function savedText(standing: Pick<LetterRow, 'state' | 'updatedAt' | 'exportedAt' | 'sentAt'>, words: AdminWords): string {
  if (standing.state !== 'draft') return lastGestureText(standing, words)
  const { t, time, dayMonth, daysAhead } = words
  const { updatedAt } = standing
  return daysAhead(updatedAt) === 0 ? t('admin.letters.editor.savedToday', { time: time(updatedAt) }) : t('admin.letters.editor.saved', { day: dayMonth(updatedAt) })
}
