import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

type Locale = 'fr' | 'en'
/** One locale's CV as `cv.yaml` gives it, with what the build adds. */
export interface CvEntry { file: string, updated: string, size?: number | null, language?: Locale }

/**
 * Adds to each locale's CV the size of its file and its language, read in `public/` at build (Spec 16: the size is
 * computed, not typed). A locale without its own file uses the other one, and says so through `language`.
 * @param cv The parsed `cv.yaml`, changed in place.
 * @param publicDir The `public/` folder.
 */
export function measureCv(cv: Record<Locale, CvEntry>, publicDir: string) {
  /**
   * The size of a CV file, if it exists.
   * @param file Its path under `public/`.
   * @returns Its size in bytes, or null.
   */
  const sizeOf = (file: string) => (existsSync(join(publicDir, file)) ? statSync(join(publicDir, file)).size : null)
  const sizes = { fr: sizeOf(cv.fr.file), en: sizeOf(cv.en.file) }
  for (const locale of ['fr', 'en'] as const) {
    const other = locale === 'fr' ? 'en' : 'fr'
    const own = sizes[locale] !== null
    const borrowed = !own && sizes[other] !== null
    if (borrowed) cv[locale].file = cv[other].file
    cv[locale].size = own ? sizes[locale] : sizes[other]
    cv[locale].language = borrowed ? other : locale
  }
}
