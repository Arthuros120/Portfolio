import { z } from 'zod'

/** Markers allowed while content is missing (Spec 14). */
export const MARKERS = ['[PLACEHOLDER]', '[TO PROVIDE]'] as const

const marker = z.enum(MARKERS)
const text = z.string().trim().min(1)

/** A text shown in both locales: a missing locale fails the build. */
export const localized = z.strictObject({ fr: text, en: text })

const isoDate = z.iso.date()
const url = z.url({ protocol: /^https$/ })

export const profileSchema = z.strictObject({
  name: text,
  role: localized,
  location: localized,
  summary: localized,
})

export const contactSchema = z.strictObject({
  email: z.union([z.email(), marker]),
  subject: localized,
  body: localized,
})

export const availabilitySchema = z.strictObject({
  until: z.union([isoDate, marker]),
  openTo: z.array(z.enum(['interim', 'freelance', 'cdd', 'cdi'])).min(1),
})

export const socialSchema = z.strictObject({
  github: url.nullable(),
  linkedin: url.nullable(),
  instagram: url.nullable(),
})

const postal = z.strictObject({ street: text, postcode: text, city: text, country: localized })

export const legalSchema = z.strictObject({
  publisher: z.strictObject({
    name: text,
    status: localized,
    siret: text,
    email: z.union([z.email(), marker]),
    phone: text,
    address: z.union([postal, marker]),
  }),
  director: text,
  host: z.strictObject({
    name: text,
    address: z.union([postal, marker]),
    phone: text,
  }),
})

const cvFile = z.strictObject({
  file: z.string().regex(/^\/cv\/[\w-]+\.pdf$/),
  updated: z.union([isoDate, marker]),
})

export const cvSchema = z.strictObject({ fr: cvFile, en: cvFile })

/** One entry per file of `content/`, named after the file. */
export const contentSchemas = {
  profile: profileSchema,
  contact: contactSchema,
  availability: availabilitySchema,
  social: socialSchema,
  legal: legalSchema,
  cv: cvSchema,
}

export type ContentSchemas = typeof contentSchemas
export type Content = { [K in keyof ContentSchemas]: z.infer<ContentSchemas[K]> }
