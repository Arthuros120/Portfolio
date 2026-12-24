import { z } from 'zod'
import { httpsUrl, isoDate, localized, marker, text } from './base'
import { toMonth } from './steps'

// The helpers on steps live in steps.ts, free of zod, so the browser can use them without the schemas.
export { hasCrew, isAbroad, isCurrent, orderedSteps, overlaps, parallelSteps, range, sceneOf, toMonth } from './steps'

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
