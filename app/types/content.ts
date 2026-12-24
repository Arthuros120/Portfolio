import type { Collections } from '@nuxt/content'

/** The site's languages, as the content files name them. */
export type Lang = 'fr' | 'en'
/** One project of `projects.yaml`. */
export type Project = Collections['projects']['projects'][number]
/** One tool of `skills.yaml`. */
export type Skill = Collections['skills']['skills'][number]
