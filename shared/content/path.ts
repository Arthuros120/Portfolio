import { z } from 'zod'
import { httpsUrl, isoDate, localized, marker, text } from './base'

const localizedList = z.strictObject({ fr: z.array(text).min(1), en: z.array(text).min(1) })
  .refine(l => l.fr.length === l.en.length, 'fr and en must have the same number of entries')

/** Sector illustrations of the boat scene: closed list owned by Spec 04. */
export const SCENES = ['school', 'food', 'diy', 'software', 'plant', 'grid', 'club', 'abroad-city'] as const
export const KINDS = ['education', 'student-job', 'internship', 'job', 'business'] as const

/** `YYYY-MM` or `YYYY`. */
const pathDate = z.union([z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'expected YYYY-MM or YYYY'), marker])

export const recommendationSchema = z.strictObject({
  quote: z.strictObject({ fr: text.optional(), en: text.optional() })
    .refine(q => q.fr || q.en, 'a quote needs at least one language').optional(),
  author: text.optional(),
  role: localized,
  letter: z.enum(['public', 'on-request']).optional(),
  file: z.string().regex(/^\/recommendations\/[\w-]+\.pdf$/).optional(),
  lang: z.enum(['fr', 'en']).optional(),
  profile: httpsUrl.nullable().optional(),
  consent: z.union([isoDate, marker]),
}).superRefine((r, ctx) => {
  if (!r.quote && !r.letter) ctx.addIssue({ code: 'custom', message: 'needs a quote, a letter or both' })
  if (r.letter === 'public' && !r.file) ctx.addIssue({ code: 'custom', path: ['file'], message: 'required when the letter is public' })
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
}).superRefine((s, ctx) => {
  if (s.awarded !== undefined && s.kind !== 'education') ctx.addIssue({ code: 'custom', path: ['awarded'], message: 'only for education steps' })
  const start = toMonth(s.start, 'start')
  const end = s.end === undefined ? start : toMonth(s.end, 'end')
  if (start !== null && end !== null && end < start) ctx.addIssue({ code: 'custom', path: ['end'], message: 'is before start' })
})

export const pathSchema = z.strictObject({ path: z.array(stepSchema) }).superRefine(({ path }, ctx) => {
  const seen = new Set<string>()
  path.forEach((step, i) => {
    if (seen.has(step.id)) ctx.addIssue({ code: 'custom', path: ['path', i, 'id'], message: `duplicate id "${step.id}"` })
    seen.add(step.id)
  })
})

export type Step = z.infer<typeof stepSchema>

/** Month index of a path date (`YYYY` counts as January for a start, December for an end); null for a marker. `present` is +Infinity. */
export function toMonth(value: string, edge: 'start' | 'end'): number | null {
  if (value === 'present') return Number.POSITIVE_INFINITY
  const match = /^(\d{4})(?:-(\d{2}))?$/.exec(value)
  if (!match) return null
  const month = match[2] ? Number(match[2]) : edge === 'start' ? 1 : 12
  return Number(match[1]) * 12 + month - 1
}

/** Month range of a step; a step without `end` is a one-date milestone. Null while a date is a marker. */
export function range(step: Pick<Step, 'start' | 'end'>): [number, number] | null {
  const start = toMonth(step.start, 'start')
  const end = step.end === undefined ? toMonth(step.start, 'end') : toMonth(step.end, 'end')
  return start === null || end === null ? null : [start, end]
}

/** Rendered steps, ordered by start then end; steps with a marker date go last, in file order. */
export function orderedSteps(path: Step[]): Step[] {
  const key = (s: Step) => range(s) ?? [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
  return path
    .filter(s => !s.hidden)
    .map((s, i) => ({ s, i, k: key(s) }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.i - b.i)
    .map(x => x.s)
}

/** Whether two steps share at least one month. */
export function overlaps(a: Step, b: Step): boolean {
  const ra = range(a)
  const rb = range(b)
  return !!ra && !!rb && ra[0] <= rb[1] && rb[0] <= ra[1]
}

/** Steps that overlap the given one, in path order. */
export function parallelSteps(path: Step[], step: Step): Step[] {
  return orderedSteps(path).filter(s => s !== step && overlaps(s, step))
}

export const isCurrent = (step: Step) => step.end === 'present'
export const isAbroad = (step: Step) => !!step.place && step.place.country !== 'FR'
export const hasCrew = (step: Step) => step.kind === 'job'
/** Scene illustration, education defaulting to `school`. */
export const sceneOf = (step: Step) => step.scene ?? (step.kind === 'education' ? 'school' : undefined)
