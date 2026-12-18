import { describe, expect, it } from 'vitest'
import { orderedSteps, overlaps, parallelSteps, pathSchema, toMonth, type Step } from '../../shared/content/path'

/**
 * A valid job step, for the tests.
 * @param id The step's id, also its title.
 * @param start Its start date.
 * @param end Its end date, if any.
 * @param extra Other fields.
 * @returns The parsed step.
 */
const step = (id: string, start: string, end?: string, extra: Partial<Step> = {}): Step =>
  stepOf({ id, kind: 'job', title: { fr: id, en: id }, start, ...(end ? { end } : {}), ...extra })
/**
 * Parses one raw step through the path schema, so defaults apply.
 * @param raw The step as written in YAML.
 * @returns The parsed step.
 */
const stepOf = (raw: object) => pathSchema.parse({ path: [raw] }).path[0]!

describe('toMonth', () => {
  it('reads a year as January for a start and December for an end', () => {
    expect(toMonth('2024', 'start')).toBe(2024 * 12)
    expect(toMonth('2024', 'end')).toBe(2024 * 12 + 11)
    expect(toMonth('2024-03', 'end')).toBe(2024 * 12 + 2)
  })
  it('treats present as open and a marker as unknown', () => {
    expect(toMonth('present', 'end')).toBe(Number.POSITIVE_INFINITY)
    expect(toMonth('[TO PROVIDE]', 'start')).toBeNull()
  })
})

describe('orderedSteps', () => {
  it('orders by start, then end, leaves hidden steps out and marker dates last', () => {
    const path = [
      step('c', '2022-09', 'present'),
      step('unknown', '[TO PROVIDE]'),
      step('a', '2020', '2021'),
      step('b', '2022-09', '2023-06'),
      step('gone', '2019', '2019', { hidden: true }),
    ]
    expect(orderedSteps(path).map(entry => entry.id)).toEqual(['a', 'b', 'c', 'unknown'])
  })
})

describe('overlaps', () => {
  it('finds steps that share a month, including an ongoing one', () => {
    const school = step('school', '2022-09', '2025-08')
    const job = step('job', '2025-08', 'present')
    const before = step('before', '2020', '2022-08')
    expect(overlaps(school, job)).toBe(true)
    expect(overlaps(before, school)).toBe(false)
    expect(parallelSteps([school, job, before], school).map(entry => entry.id)).toEqual(['job'])
  })
  it('places a milestone on its own month', () => {
    const diploma = step('diploma', '2025-06')
    expect(overlaps(diploma, step('x', '2025-06', '2025-09'))).toBe(true)
    expect(overlaps(diploma, step('y', '2025-07', '2025-09'))).toBe(false)
  })
  it('never overlaps while a date is a marker', () => {
    expect(overlaps(step('a', '[TO PROVIDE]'), step('b', '2020', 'present'))).toBe(false)
  })
})

describe('pathSchema', () => {
  const base = { kind: 'job', title: { fr: 't', en: 't' }, start: '2020' }
  /**
   * Validation errors of a raw path.
   * @param path The raw steps.
   * @returns One `field: message` line per issue, or undefined when valid.
   */
  const errors = (path: object[]) => pathSchema.safeParse({ path }).error?.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`)
  it('fails on a duplicate id, an unknown scene and an end before start', () => {
    expect(errors([{ id: 'a', ...base }, { id: 'a', ...base }])).toEqual(['path.1.id: duplicate id "a"'])
    expect(errors([{ id: 'a', ...base, scene: 'boat' }])?.[0]).toMatch(/^path\.0\.scene/)
    expect(errors([{ id: 'a', ...base, end: '2019' }])).toEqual(['path.0.end: is before start'])
  })
  it('requires a consent and a quote or letter on recommendations', () => {
    const rec = { role: { fr: 'r', en: 'r' } }
    expect(errors([{ id: 'a', ...base, recommendations: [rec] }])?.[0]).toMatch(/^path\.0\.recommendations\.0\.consent/)
    expect(errors([{ id: 'a', ...base, recommendations: [{ ...rec, consent: '2026-12-16' }] }]))
      .toEqual(['path.0.recommendations.0: needs a quote, a letter or both'])
  })
})
