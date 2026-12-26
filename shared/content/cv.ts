import { z } from 'zod'
import { localized, publicFile, slug, text } from './base'

/** One line of the ATS style, four of the side column in the site style (Spec 23, “Skills note”). */
const SKILLS_NOTE_LENGTH = 110

/** `cv.yaml`: what the CVs say that no other content file holds, and how the one-page files make room (Spec 23). */
export const cvSchema = z.strictObject({
  /** False while no CV is offered on the public site: it shows no download (Spec 16, decision 88). */
  offered: z.boolean().default(true),
  /** His photo in the style of the site; none when null. The plain style never has one (Spec 23). */
  photo: publicFile('about', 'avif|webp|png|jpg').nullable().default(null),
  /** The two lines under the name. */
  headline: localized,
  /** The sentence under the skills heading; left out, nothing is printed. */
  skillsNote: z.strictObject({ fr: text.max(SKILLS_NOTE_LENGTH), en: text.max(SKILLS_NOTE_LENGTH) }).optional(),
  /** Spoken languages. */
  languages: z.array(z.strictObject({ name: localized, level: localized })).min(1),
  /** The one-page files; an empty list follows the rule of Spec 23. */
  onePage: z.strictObject({
    /** Details printed under a highlighted step, at most. */
    bullets: z.number().int().min(0).default(3),
    /** The only steps printed, education included. */
    steps: z.array(slug).default([]),
    /** The only projects printed, in this order. */
    projects: z.array(slug).default([]),
    /** The only tools printed, in the order of `skills.yaml`. */
    skills: z.array(slug).default([]),
  }).prefault({}),
})
