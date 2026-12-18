import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// Spec 11: a missing translation key fails the checks.
const keys = (locale: string) => {
  const flat = (o: object, prefix = ''): string[] => Object.entries(o)
    .flatMap(([k, v]) => (typeof v === 'object' ? flat(v, `${prefix}${k}.`) : [`${prefix}${k}`]))
  return flat(JSON.parse(readFileSync(`i18n/locales/${locale}.json`, 'utf8'))).sort()
}

it('fr and en locale files have the same keys', () => {
  expect(keys('en')).toEqual(keys('fr'))
})
