import { z } from 'zod'

import { MARKERS } from './markers'

export { MARKERS }

export const marker = z.enum(MARKERS)
export const text = z.string().trim().min(1)
/** A text shown in both locales: a missing locale fails the build. */
export const localized = z.strictObject({ fr: text, en: text })
export const httpsUrl = z.url({ protocol: /^https$/ })
/** The id of an entry, as other files name it. */
export const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'expected a lowercase slug')
export const isoDate = z.iso.date()

/**
 * A path to a file under `public/`.
 * @param folder The folder under `public/`.
 * @param extensions The allowed extensions, as a regular expression alternation.
 * @returns The schema of that path.
 */
export const publicFile = (folder: string, extensions: string) =>
  z.string().regex(new RegExp(`^/${folder}/[\\w./-]+\\.(${extensions})$`), `expected a file under /${folder}/`)
