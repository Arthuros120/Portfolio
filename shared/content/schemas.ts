import { z } from 'zod'
import { pathSchema } from './path'
import { interestsSchema, postsSchema, projectsSchema, skillsSchema } from './sections'
import { httpsUrl, isoDate, localized, marker, text } from './base'

export { MARKERS, localized } from './base'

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
  github: httpsUrl.nullable(),
  linkedin: httpsUrl.nullable(),
  instagram: httpsUrl.nullable(),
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
  path: pathSchema,
  projects: projectsSchema,
  skills: skillsSchema,
  interests: interestsSchema,
  posts: postsSchema,
}

export type ContentSchemas = typeof contentSchemas
export type Content = { [K in keyof ContentSchemas]: z.infer<ContentSchemas[K]> }

/** Links between files: every referenced id must exist. Returns `file: field: message` lines. */
export function checkReferences(c: Content): string[] {
  const problems: string[] = []
  const steps = new Set(c.path.path.map(s => s.id))
  const projects = new Set(c.projects.projects.map(p => p.id))
  c.projects.projects.forEach((p, i) => {
    if (p.step && !steps.has(p.step)) problems.push(`content/projects.yaml: projects.${i}.step: unknown step "${p.step}"`)
  })
  c.skills.skills.forEach((s, i) => s.projects.forEach((id, j) => {
    if (!projects.has(id)) problems.push(`content/skills.yaml: skills.${i}.projects.${j}: unknown project "${id}"`)
  }))
  c.interests.interests.forEach((it, i) => {
    if (it.step && !steps.has(it.step)) problems.push(`content/interests.yaml: interests.${i}.step: unknown step "${it.step}"`)
  })
  return problems
}
