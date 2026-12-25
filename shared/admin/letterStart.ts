import en from '../../i18n/locales/letter.en.json' with { type: 'json' }
import fr from '../../i18n/locales/letter.fr.json' with { type: 'json' }
import { fill, inLine } from '../cv/words'
import type { ApplicationSheet } from './applicationRows'
import type { Language } from './contactRows'
import { LETTER_BOUNDS } from './letterRows'
import type { LetterBlock, LetterPart, LetterText } from './letterRows'
import { LETTER_PARTS } from './vocabulary'

// How a letter starts (Spec 26, “Starting points”): filled with what is known of its application, never blank.

const WORDS = { fr, en }

/** What a letter takes from its application. */
export type LetterApplication = Pick<ApplicationSheet, 'jobTitle' | 'company' | 'place' | 'kind' | 'offerReference'>

/** Who a letter is addressed to. */
export interface LetterPerson { firstName: string, lastName: string, role: string | null }

/** What a workplace is when it is not a city, which an address cannot name. */
const REMOTE = /t[ée]l[ée]travail|remote|distance/i

/**
 * Puts a name in a French or English text where a field in brackets stands for it. In French, “de” is cut before a vowel.
 * @param text The text.
 * @param field The field, without its brackets.
 * @param name The name.
 * @returns The text.
 */
function replaceField(text: string, field: string, name: string): string {
  // Functions, because a `$` in a name means something in a replacement text.
  const cut = /^[aeiouyàâéèêëîïôûùœæ]/i.test(name) ? text.replaceAll(new RegExp(String.raw`(?<!\p{L})([dD])e \[${field}\]`, 'gu'), (_match, letter: string) => `${letter}’${name}`) : text
  return cut.replaceAll(`[${field}]`, () => name)
}

/**
 * Fills a base paragraph with the job and the company of a letter.
 * @param text The paragraph; `[poste]` and `[entreprise]` stand for them, in both languages.
 * @param application The application.
 * @returns The paragraph; its other fields in brackets stay, for him to fill.
 */
export const fillBlock = (text: string, application: Pick<LetterApplication, 'jobTitle' | 'company'>): string =>
  replaceField(replaceField(text, 'poste', inLine(application.jobTitle)), 'entreprise', application.company)

/**
 * Writes the subject of a letter.
 * @param application The application.
 * @param language The language of the letter.
 * @returns “Candidature au poste de chef de projet IT (réf. CP-IT-2026-12)”, cut to its bound; the reference is left out
 * when it does not fit.
 */
export function letterSubject(application: Omit<LetterApplication, 'place'>, language: Language): string {
  const words = WORDS[language].subject
  const subject = fillBlock(fill(words[application.kind], { job: '[poste]' }), application)
  const reference = application.offerReference ? fill(words.reference, { reference: application.offerReference }) : ''
  return (subject.length + reference.length <= LETTER_BOUNDS.subject ? subject + reference : subject).slice(0, LETTER_BOUNDS.subject)
}

/**
 * Writes the address of a letter.
 * @param application The application.
 * @param person The person, when one is known.
 * @returns Its lines: the name and the role of the person, the company, the city.
 */
export const letterRecipient = (application: Pick<LetterApplication, 'company' | 'place'>, person?: LetterPerson): string[] => [
  person && `${person.firstName} ${person.lastName}`, person?.role, application.company, application.place && !REMOTE.test(application.place) ? application.place : null,
].filter(line => !!line) as string[]

/**
 * Writes a new letter from the base paragraphs.
 * @param application The application.
 * @param language The language of the letter.
 * @param defaults The default base paragraphs of that language.
 * @returns Its text; a part without a default is empty.
 */
export function startLetter(application: LetterApplication, language: Language, defaults: Pick<LetterBlock, 'part' | 'text'>[]): LetterText {
  const { greeting, closing } = WORDS[language]
  return {
    subject: letterSubject(application, language),
    greeting,
    // Cut to its bound: a long job title may make the paragraph longer than it was saved.
    paragraphs: LETTER_PARTS.map(part => fillBlock(defaults.find(block => block.part === part)?.text ?? '', application).slice(0, LETTER_BOUNDS.paragraph)),
    closing,
  }
}

/** A letter to copy, with the names it holds. */
export interface CopiedLetter extends Pick<LetterText, 'paragraphs' | 'closing'>, Pick<LetterApplication, 'jobTitle' | 'company'> {
  language: Language
  person?: LetterPerson
}

/**
 * Finds a name in a text, whole and as it is written.
 * @param name The name.
 * @returns The pattern.
 */
// Only the signs of a pattern are escaped: with the `u` flag, escaping any other one, such as a hyphen, is an error.
const wholeName = (name: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])${name.replace(/[\\^$.*+?()[\]{}|/]/g, String.raw`\$&`).replace(/\s+/g, String.raw`\s+`)}(?![\p{L}\p{N}])`, 'gu')

/**
 * Changes the names of a paragraph for another application. “Parcours” says who he is: his own job may have the name of
 * the job he applied for, and must not change. In “Motivation” both can be meant, so the job becomes a field to fill.
 * @param text The paragraph.
 * @param part Its part.
 * @param source The letter it comes from.
 * @param application The application of the new letter.
 * @returns The paragraph; the person of the first letter becomes a field too: nobody must read somebody else’s name.
 */
function renameIn(text: string, part: LetterPart, source: CopiedLetter, application: LetterApplication): string {
  const { person, company, jobTitle } = source
  // As they are written or in capitals only: in lower case, a name alone may be a word (“petit”).
  const people = person ? [`${person.firstName} ${person.lastName}`, person.lastName, person.firstName].flatMap(name => [name, name.toUpperCase()]) : []
  const withoutPerson = people.reduce((result, name) => result.replaceAll(wholeName(name), '[destinataire]'), text)
  if (part === 'path') return withoutPerson
  // By way of the fields, so that a name just written is not taken for the next one to change.
  const fields = [jobTitle, inLine(jobTitle)].reduce((result, name) => result.replaceAll(wholeName(name), '[poste]'), withoutPerson.replaceAll(wholeName(company), '[entreprise]'))
    .replaceAll(/(?<!\p{L})([dD])’(?=\[(?:poste|entreprise)\])/gu, '$1e ')
  return part === 'motivation' ? replaceField(fields, 'entreprise', application.company) : fillBlock(fields, application)
}

/**
 * Writes a letter from that of another application: the same paragraphs, under the names of the new one. The greeting is
 * the default one, since it may name the person of the first letter.
 * @param source The letter to copy.
 * @param application The application of the new letter.
 * @returns Its text.
 */
export function copyLetter(source: CopiedLetter, application: LetterApplication): LetterText {
  return {
    subject: letterSubject(application, source.language),
    greeting: WORDS[source.language].greeting,
    paragraphs: LETTER_PARTS.map((part, index) => renameIn(source.paragraphs[index] ?? '', part, source, application).slice(0, LETTER_BOUNDS.paragraph)),
    closing: renameIn(source.closing, 'closing', source, application).slice(0, LETTER_BOUNDS.closing),
  }
}
