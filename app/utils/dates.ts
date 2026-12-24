import type { Step } from '#shared/content/path'

/** One end of a step as a page writes it, with its machine-readable date when there is one. */
export interface DateEdge {
  text: string
  datetime?: string
}

/** How a page writes the dates of a step: `short` as the scene's lines (`MM/YYYY`), `long` with the month's name. */
export interface DateWords {
  locale: 'fr' | 'en'
  /** The end of a step that is still running. */
  today: string
  long?: boolean
}

/**
 * Writes one date of `path.yaml` with its precision (Spec 06): a month, or a year alone.
 * @param value A date, `present` or a placeholder.
 * @param words The visitor's language and the form.
 * @returns The text and, for a real date, its `datetime`.
 */
export function dateEdge(value: string, words: DateWords): DateEdge {
  if (value === 'present') return { text: words.today }
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value)
  if (!match) return { text: value }
  const [, year, month] = match
  if (!month) return { text: year!, datetime: value }
  if (!words.long) return { text: `${month}/${year}`, datetime: value }
  // Noon UTC on the first day: the month stays the same in every time zone.
  const text = new Intl.DateTimeFormat(words.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(Number(year), Number(month) - 1, 1, 12)))
  return { text, datetime: value }
}

/**
 * The dates of a step: its start, then its end unless it is a milestone.
 * @param step The step.
 * @param words The visitor's language and the form.
 * @returns One or two ends.
 */
export function stepDates(step: Pick<Step, 'start' | 'end'>, words: DateWords): DateEdge[] {
  const start = dateEdge(step.start, words)
  return step.end === undefined ? [start] : [start, dateEdge(step.end, words)]
}

/**
 * Writes a full date as the visitor reads it: “24 décembre 2026”.
 * @param date An ISO date.
 * @param locale The visitor's language.
 * @returns The date, its month by its name.
 */
export function longDate(date: string, locale: 'fr' | 'en'): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
}

/**
 * Today's date in Paris, where the contact's countdown is counted (Spec 09).
 * @returns The date as `YYYY-MM-DD`.
 */
export function todayInParis(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

/**
 * Whole days from one date to another.
 * @param from The first date, `YYYY-MM-DD`.
 * @param to The second date, `YYYY-MM-DD`.
 * @returns The number of days, negative when `to` has passed.
 */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}
