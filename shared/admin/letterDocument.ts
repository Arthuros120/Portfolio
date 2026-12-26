import en from '../../i18n/locales/letter.en.json' with { type: 'json' }
import fr from '../../i18n/locales/letter.fr.json' with { type: 'json' }
import { fill, inLine } from '../cv/words'
import type { Language } from './contactRows'
import { LETTER_BOUNDS } from './letterRows'
import type { LetterSheet } from './letterRows'

// What the page of a letter says besides what Arthur writes (Spec 26, “What a letter holds”), in its own language.

const WORDS = { fr, en }

/**
 * The words of a letter that he does not type.
 * @param language The language of the letter.
 * @returns Its words.
 */
export const letterWords = (language: Language): typeof fr => WORDS[language]

/**
 * Writes a day as a letter does, in Paris.
 * @param moment The moment.
 * @param language The language of the letter.
 * @returns “21 décembre 2026”, “1er janvier 2027” or “21 December 2026”.
 */
export function letterDay(moment: Date, language: Language): string {
  const day = new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(moment)
  return language === 'fr' ? day.replace(/^1 /, '1er ') : day
}

/**
 * Writes the place and the date of a letter.
 * @param city The city of Arthur.
 * @param moment The day of the letter.
 * @param language The language of the letter.
 * @returns “Nantes, le 21 décembre 2026” or “Nantes, 21 December 2026”.
 */
export const letterPlaceAndDate = (city: string, moment: Date, language: Language): string => fill(WORDS[language].dated, { city, date: letterDay(moment, language) })

/**
 * Says which day a letter bears: that of its export, or today while it is a draft.
 * @param letter The letter.
 * @param now Today.
 * @returns The day.
 */
export const letterMoment = (letter: Pick<LetterSheet, 'state' | 'exportedAt'>, now: Date): Date => letter.state !== 'draft' && letter.exportedAt ? new Date(letter.exportedAt) : now

/**
 * Writes what follows “Objet :” or “Re:”.
 * @param subject The subject, as he typed it.
 * @returns It, with a small letter.
 */
export const subjectInLine = (subject: string): string => inLine(subject.trim())

/**
 * Cuts a field of a letter into the paragraphs it prints.
 * @param text The field.
 * @returns Its paragraphs: a blank line starts a new one, a single line break stays inside.
 */
export const printedParagraphs = (text: string): string[] => text.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean)

/**
 * Finds the fields still to fill in a text, to show them on the page.
 * @param text The text.
 * @returns Its pieces, in order.
 */
export const bracketPieces = (text: string): { text: string, isField: boolean }[] =>
  text.split(/(\[[^[\]]*\])/).filter(Boolean).map(piece => ({ text: piece, isField: /^\[[^[\]]*\]$/.test(piece) }))

/**
 * Names the file of a letter: the title of the page that prints it, which the browser proposes.
 * @param letter The letter.
 * @returns `arthur-hamelin-lettre-entreprise-a-chef-de-projet-it`, without its extension.
 */
export const letterFileName = (letter: Pick<LetterSheet, 'language' | 'company' | 'jobTitle'>): string =>
  [WORDS[letter.language].fileName, letter.company, letter.jobTitle].join(' ')
    .replaceAll('œ', 'oe').replaceAll('Œ', 'oe').normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase().replaceAll(/[^a-z\d]+/g, '-').replaceAll(/^-|-$/g, '')
    // The file systems take 255 characters, the extension included.
    .slice(0, LETTER_BOUNDS.fileName)
