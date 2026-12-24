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
  /** The two sentences under the contact title: what he looks for, what he brings (Spec 09). */
  intro: localized,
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
    /** Left out when the host publishes none: the page then says no number is known. */
    phone: text.optional(),
  }),
  /** The date of the last change to the legal notice's text (Spec 17). */
  updated: z.union([isoDate, marker]),
})

const cvFile = z.strictObject({
  file: z.string().regex(/^\/cv\/[\w-]+\.pdf$/),
  updated: z.union([isoDate, marker]),
  /** Added at build from the file (shared/content/cv.ts), never written in the YAML. */
  size: z.number().int().positive().nullable().optional(),
  /** The file's language, added at build: the other locale's when this one has no file of its own. */
  language: z.enum(['fr', 'en']).optional(),
})

export const cvSchema = z.strictObject({
  /** False while no CV is offered: the site shows no download and the build needs no PDF (Spec 16). */
  offered: z.boolean().default(true),
  fr: cvFile,
  en: cvFile,
})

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
export type Content = { [Name in keyof ContentSchemas]: z.infer<ContentSchemas[Name]> }

/**
 * Links between files: every referenced id must exist.
 * @param content The validated content.
 * @returns One `file: field: message` line per broken link.
 */
export function checkReferences(content: Content): string[] {
  const problems: string[] = []
  const steps = new Set(content.path.path.map(step => step.id))
  const projects = new Set(content.projects.projects.map(project => project.id))
  content.projects.projects.forEach((project, index) => {
    if (project.step && !steps.has(project.step)) problems.push(`content/projects.yaml: projects.${index}.step: unknown step "${project.step}"`)
  })
  const skills = new Set(content.skills.skills.map(skill => skill.id))
  content.projects.projects.forEach((project, index) => project.stack.forEach((id, stackIndex) => {
    if (!skills.has(id)) problems.push(`content/projects.yaml: projects.${index}.stack.${stackIndex}: unknown skill "${id}"`)
  }))
  content.skills.skills.forEach((skill, index) => skill.projects.forEach((id, projectIndex) => {
    if (!projects.has(id)) problems.push(`content/skills.yaml: skills.${index}.projects.${projectIndex}: unknown project "${id}"`)
  }))
  content.interests.interests.forEach((interest, index) => {
    if (interest.step && !steps.has(interest.step)) problems.push(`content/interests.yaml: interests.${index}.step: unknown step "${interest.step}"`)
  })
  return problems
}
