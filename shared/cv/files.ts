// The eight CVs (Spec 23), in one list read by the build that prints them, the private area and the e-mails. It holds no
// `zod`: the public pages read the file names from here too (Spec 18 script budget).

export const CV_STYLES = ['site', 'ats'] as const
export const CV_LENGTHS = ['one-page', 'full'] as const
export const CV_LOCALES = ['fr', 'en'] as const

export type CvStyle = typeof CV_STYLES[number]
export type CvLength = typeof CV_LENGTHS[number]
export type CvLocale = typeof CV_LOCALES[number]

/** Where the printed files wait for the build that packs them. */
export const CV_FOLDER = '.cv/files'
/** Where what the build says of them waits, for the private area and the download of the site. */
export const CV_DATA_FOLDER = '.cv/data'

/** What tells one CV from the seven others. */
export interface CvVariant { style: CvStyle, length: CvLength, locale: CvLocale }
/** The id of a CV, kept with the application or the e-mail that carried it (Spec 28). */
export type CvFileId = `${CvStyle}-${CvLength}-${CvLocale}`
/** One of the eight files. */
export interface CvFile extends CvVariant { id: CvFileId, fileName: string }

/** What the build says of the printed files. */
export interface CvManifest { builtOn: string, files: { id: CvFileId, fileName: string, pages: number, bytes: number }[] }

/** The part of the file name that says the length: the French files say it in French. */
const LENGTH_NAMES = { 'one-page': { fr: '', en: '' }, 'full': { fr: '-complet', en: '-full' } } as const

/**
 * The name and id of a CV, following the table of Spec 23.
 * @param variant Its style, length and language.
 * @returns The file.
 */
function cvFile(variant: CvVariant): CvFile {
  const { style, length, locale } = variant
  return {
    ...variant,
    id: `${style}-${length}-${locale}`,
    fileName: `arthur-hamelin-cv${style === 'ats' ? '-ats' : ''}${LENGTH_NAMES[length][locale]}-${locale}.pdf`,
  }
}

/** The eight files: language by language, the site style first, one page before the full version. */
export const CV_FILES: readonly CvFile[] = CV_LOCALES.flatMap(locale =>
  CV_STYLES.flatMap(style => CV_LENGTHS.map(length => cvFile({ style, length, locale }))))

/**
 * The address a CV is downloaded from.
 * @param file One of the eight files.
 * @returns Its path on the site.
 */
export const cvPath = (file: CvFile) => `/cv/${file.fileName}`

/**
 * The file behind “Télécharger le CV”: the site style, on one page (Spec 16).
 * @param locale The visitor's language.
 * @returns The file in that language.
 */
export const mainCv = (locale: CvLocale) => CV_FILES.find(file => file.id === `site-one-page-${locale}`)!
