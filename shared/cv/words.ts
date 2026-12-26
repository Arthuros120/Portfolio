import en from '../../i18n/locales/cv.en.json' with { type: 'json' }
import fr from '../../i18n/locales/cv.fr.json' with { type: 'json' }
import type { CvLocale } from './files'

// The words of the CVs that are not content: headings, “present”, contracts. In files of their own, so that the public
// pages, which never draw a CV, do not download them.
const WORDS: Record<CvLocale, typeof fr> = { fr, en }

/** The words of the CVs in one language. */
export type CvWords = typeof fr

/**
 * The words of the CVs.
 * @param locale The language of the CV.
 * @returns Its words.
 */
export const cvWords = (locale: CvLocale): CvWords => WORDS[locale]

/**
 * Fills the `{name}` holes of a sentence.
 * @param sentence A sentence of the words files.
 * @param values The value of each hole.
 * @returns The sentence.
 */
export const fill = (sentence: string, values: Record<string, string>) =>
  sentence.replace(/\{(\w+)\}/g, (hole, name: string) => values[name] ?? hole)

/**
 * Lowers the first letter of a label placed inside a line, unless the word is an acronym or a name written with other
 * capitals (“DJ”, “PWA”).
 * @param label A label of the content.
 * @returns The label, to follow a comma or a colon.
 */
export const inLine = (label: string) => (/^\p{Lu}\p{Ll}+(?!\p{L})/u.test(label) ? label[0]!.toLowerCase() + label.slice(1) : label)
