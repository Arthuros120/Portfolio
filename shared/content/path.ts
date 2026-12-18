import { z } from 'zod'
import { httpsUrl, isoDate, localized, marker, text } from './base'

const localizedList = z.strictObject({ fr: z.array(text).min(1), en: z.array(text).min(1) })
  .refine(list => list.fr.length === list.en.length, 'fr and en must have the same number of entries')

/** Sector illustrations of the boat scene: closed list owned by Spec 04. */
export const SCENES = ['school', 'food', 'diy', 'software', 'plant', 'grid', 'club', 'abroad-city'] as const
export const KINDS = ['education', 'student-job', 'internship', 'job', 'business'] as const

/** `YYYY-MM` or `YYYY`. */
const pathDate = z.union([z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'expected YYYY-MM or YYYY'), marker])

export const recommendationSchema = z.strictObject({
  quote: z.strictObject({ fr: text.optional(), en: text.optional() })
    .refine(quote => quote.fr || quote.en, 'a quote needs at least one language').optional(),
  author: text.optional(),
  role: localized,
  letter: z.enum(['public', 'on-request']).optional(),
  file: z.string().regex(/^\/recommendations\/[\w-]+\.pdf$/).optional(),
  lang: z.enum(['fr', 'en']).optional(),
  profile: httpsUrl.nullable().optional(),
  consent: isoDate,
}).superRefine((recommendation, ctx) => {
  if (!recommendation.quote && !recommendation.letter) ctx.addIssue({ code: 'custom', message: 'needs a quote, a letter or both' })
  if (recommendation.letter === 'public' && !recommendation.file) ctx.addIssue({ code: 'custom', path: ['file'], message: 'required when the letter is public' })
})

export const stepSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'expected a lowercase slug'),
  kind: z.enum(KINDS),
  title: localized,
  short: localized.optional(),
  organization: z.strictObject({ name: text, url: z.union([httpsUrl, marker]).optional() }).optional(),
  place: z.strictObject({ city: text, country: z.string().regex(/^[A-Z]{2}$/, 'expected an ISO 3166-1 alpha-2 code') }).optional(),
  start: pathDate,
  end: z.union([pathDate, z.literal('present')]).optional(),
  sector: localized.optional(),
  scene: z.enum(SCENES).optional(),
  it: z.boolean().default(false),
  keywords: localizedList.optional(),
  summary: localized.optional(),
  details: localizedList.optional(),
  awarded: z.boolean().optional(),
  highlight: z.boolean().default(false),
  hidden: z.boolean().default(false),
  recommendations: z.array(recommendationSchema).optional(),
}).superRefine((step, ctx) => {
  if (step.awarded !== undefined && step.kind !== 'education') ctx.addIssue({ code: 'custom', path: ['awarded'], message: 'only for education steps' })
  const start = toMonth(step.start, 'start')
  const end = step.end === undefined ? start : toMonth(step.end, 'end')
  if (start !== null && end !== null && end < start) ctx.addIssue({ code: 'custom', path: ['end'], message: 'is before start' })
})

export const pathSchema = z.strictObject({ path: z.array(stepSchema) }).superRefine(({ path }, ctx) => {
  const seen = new Set<string>()
  path.forEach((step, index) => {
    if (seen.has(step.id)) ctx.addIssue({ code: 'custom', path: ['path', index, 'id'], message: `duplicate id "${step.id}"` })
    seen.add(step.id)
  })
})

export type Step = z.infer<typeof stepSchema>

/**
 * Month index of a path date, to compare dates.
 * @param value `YYYY-MM`, `YYYY` (January for a start, December for an end), `present` or a marker.
 * @param edge Whether the date starts or ends a step.
 * @returns The month index, +Infinity for `present`, null for a marker.
 */
export function toMonth(value: string, edge: 'start' | 'end'): number | null {
  if (value === 'present') return Number.POSITIVE_INFINITY
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value)
  if (!match) return null
  const month = match[2] ? Number(match[2]) : edge === 'start' ? 1 : 12
  return Number(match[1]) * 12 + month - 1
}

/**
 * Month range of a step; a step without `end` is a one-date milestone.
 * @param step The step's dates.
 * @returns First and last month, or null while a date is a marker.
 */
export function range(step: Pick<Step, 'start' | 'end'>): [number, number] | null {
  const start = toMonth(step.start, 'start')
  const end = step.end === undefined ? toMonth(step.start, 'end') : toMonth(step.end, 'end')
  return start === null || end === null ? null : [start, end]
}

/**
 * Rendered steps, ordered by start then end; steps with a marker date go last, in file order.
 * @param path Every step of `path.yaml`.
 * @returns The visible steps, in order.
 */
export function orderedSteps(path: Step[]): Step[] {
  /**
   * Sort key of a step.
   * @param step A step.
   * @returns Its month range, or infinity while a date is a marker.
   */
  const sortKey = (step: Step) => range(step) ?? [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
  return path
    .filter(step => !step.hidden)
    .map((step, index) => ({ step, index, months: sortKey(step) }))
    .sort((first, second) => first.months[0] - second.months[0] || first.months[1] - second.months[1] || first.index - second.index)
    .map(entry => entry.step)
}

/**
 * Whether two steps share at least one month.
 * @param first A step.
 * @param second Another step.
 * @returns True when their month ranges meet.
 */
export function overlaps(first: Step, second: Step): boolean {
  const firstRange = range(first)
  const secondRange = range(second)
  return !!firstRange && !!secondRange && firstRange[0] <= secondRange[1] && secondRange[0] <= firstRange[1]
}

/**
 * Steps that overlap the given one, in path order.
 * @param path Every step of `path.yaml`.
 * @param step The step to compare with.
 * @returns The other visible steps that share a month with it.
 */
export function parallelSteps(path: Step[], step: Step): Step[] {
  return orderedSteps(path).filter(other => other !== step && overlaps(other, step))
}

/**
 * Whether a step is still running.
 * @param step A step.
 * @returns True when it ends at `present`.
 */
export const isCurrent = (step: Step) => step.end === 'present'
/**
 * Whether a step took place outside France.
 * @param step A step.
 * @returns True when its country is not FR.
 */
export const isAbroad = (step: Step) => !!step.place && step.place.country !== 'FR'
/**
 * Whether the scene shows a crew on the boat for this step (Spec 04).
 * @param step A step.
 * @returns True for jobs.
 */
export const hasCrew = (step: Step) => step.kind === 'job'
/**
 * Scene illustration of a step, education defaulting to `school`.
 * @param step A step.
 * @returns The illustration, or undefined when the step has none.
 */
export const sceneOf = (step: Step) => step.scene ?? (step.kind === 'education' ? 'school' : undefined)
