import type { Language } from './contactRows'
import { letterIssues } from './letterIssues'
import type { LetterText } from './letterRows'

// The text of a letter in the e-mail of its application (Specs 22 and 26): an e-mail has its own subject, greeting and
// signature, so only the paragraphs travel.

/** Why the text of a letter cannot be copied yet. */
export type LetterCopyRefusal = 'bracket' | 'motivation' | 'unread'

/** The letter of an application, as the composer offers it. */
export interface MailLetter {
  id: string
  language: Language
  /** Its paragraphs, separated by an empty line; empty while they cannot be copied. */
  message: string
  refusal: LetterCopyRefusal | null
}

/**
 * Says why the text of a letter cannot be copied: the rules of its export, but those on its page and on what the e-mail
 * has of its own.
 * @param letter The letter.
 * @returns The first reason, or null when it can.
 */
export function letterCopyRefusal(letter: LetterText & { draftedByModel: boolean, reviewed: boolean }): LetterCopyRefusal | null {
  const issues = letterIssues({ ...letter, recipient: [] })
  if (issues.some(({ kind }) => kind === 'bracket')) return 'bracket'
  if (issues.some(issue => issue.kind === 'empty' && issue.field === 'motivation')) return 'motivation'
  return issues.some(({ kind }) => kind === 'unread') ? 'unread' : null
}

/**
 * Puts the paragraphs of a letter together, as a message.
 * @param paragraphs The paragraphs, some empty.
 * @returns The message.
 */
export const letterMessage = (paragraphs: string[]): string => paragraphs.map(text => text.trim()).filter(Boolean).join('\n\n')

/**
 * Writes a text on one line, to compare it.
 * @param text The text.
 * @returns It, with single spaces.
 */
const onOneLine = (text: string): string => text.replace(/\s+/g, ' ').trim()

/** The length from which a paragraph is not in a message by chance, in characters. */
const TELLING_LENGTH = 40

/**
 * Says whether a message holds the text of a letter. He may change it once copied: one paragraph left as it was is enough,
 * unless it is a few words that any e-mail could hold.
 * @param message The message.
 * @param paragraphs The paragraphs of the letter.
 * @returns Whether the letter left with it.
 */
export function carriesLetter(message: string, paragraphs: string[]): boolean {
  const sent = onOneLine(message)
  return paragraphs.map(onOneLine).some(text => text.length >= TELLING_LENGTH && sent.includes(text))
}
