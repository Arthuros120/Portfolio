import { expect, it } from 'vitest'
import { dateEdge, daysBetween, longDate, stepDates } from '../../app/utils/dates'

it('writes a full date with the month by its name, in both languages', () => {
  expect(longDate('2026-09-01', 'fr')).toBe('1 septembre 2026')
  expect(longDate('2026-09-01', 'en')).toBe('September 1, 2026')
})

it('counts whole days, across a clock change and backwards', () => {
  expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2)
  expect(daysBetween('2026-09-02', '2026-09-01')).toBe(-1)
})

it('keeps the precision of a date and shows a marker as it is', () => {
  const words = { locale: 'fr' as const, today: 'aujourd’hui', long: true }
  expect(dateEdge('2024-10', words)).toEqual({ text: 'octobre 2024', datetime: '2024-10' })
  expect(dateEdge('2024', words)).toEqual({ text: '2024', datetime: '2024' })
  expect(dateEdge('[TO PROVIDE]', words)).toEqual({ text: '[TO PROVIDE]' })
  expect(stepDates({ start: '2024-10', end: 'present' }, { ...words, long: false }).map(edge => edge.text)).toEqual(['10/2024', 'aujourd’hui'])
})
