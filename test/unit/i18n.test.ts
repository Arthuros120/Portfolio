import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// Spec 11: a missing translation key fails the checks.
/**
 * Every key of a locale file, as dotted paths.
 * @param locale The locale code, which names the file.
 * @returns The sorted keys.
 */
const keys = (locale: string) => {
  /**
   * Flattens nested messages into dotted keys.
   * @param messages A level of the locale file.
   * @param prefix The dotted path of that level.
   * @returns The keys under that level.
   */
  const flat = (messages: object, prefix = ''): string[] => Object.entries(messages)
    .flatMap(([key, value]) => (typeof value === 'object' ? flat(value, `${prefix}${key}.`) : [`${prefix}${key}`]))
  return flat(JSON.parse(readFileSync(`i18n/locales/${locale}.json`, 'utf8'))).sort()
}

it('fr and en locale files have the same keys', () => {
  expect(keys('en')).toEqual(keys('fr'))
  for (const part of ['cv', 'mail', 'objection', 'legal', 'letter']) expect(keys(`${part}.en`), part).toEqual(keys(`${part}.fr`))
})
