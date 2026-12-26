import messages from '../../i18n/locales/admin.fr.json'
import type { AdminWords } from '../../app/utils/adminApplications'

/**
 * Reads a text of the area, as vue-i18n does.
 * @param key Its key.
 * @param values What it names.
 * @param count What chooses between its singular and its plural.
 * @returns The text; it throws when there is none.
 */
export function translate(key: string, values: Record<string, string | number> = {}, count = 1): string {
  const text = key.split('.').reduce<unknown>((part, name) => (part as Record<string, unknown>)?.[name], messages)
  if (typeof text !== 'string') throw new Error(`no text for ${key}`)
  const forms = text.split(' | ')
  return forms[count > 1 ? forms.length - 1 : 0]!.replace(/\{(\w+)\}/g, (_match, name: string) => String(values[name] ?? count))
}

/**
 * Writes texts and dates as the screens do on a given day, in winter time.
 * @param today The day, as YYYY-MM-DD.
 * @returns What the sentences of the screens need.
 */
export const wordsOn = (today: string): AdminWords => ({
  t: translate,
  day: date => date.slice(0, 10).split('-').reverse().join('/'),
  full: date => `${date.slice(0, 10).split('-').reverse().join('/')}${date.slice(11, 16) === '00:00' ? '' : ` à ${date.slice(11, 16)}`}`,
  dayMonth: date => `${date.slice(8, 10)}/${date.slice(5, 7)}`,
  time: date => date.slice(11, 16),
  daysAhead: date => (Date.parse(date.slice(0, 10)) - Date.parse(today)) / 86_400_000,
})
