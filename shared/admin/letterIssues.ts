import type { LetterText } from './letterRows'
import { LETTER_PARTS } from './vocabulary'

/** What keeps a letter from leaving. */
export type LetterIssue
  /** A field in square brackets, still to fill. */
  = | { kind: 'bracket', text: string }
  /** A field a letter cannot do without. */
    | { kind: 'empty', field: 'subject' | 'greeting' | 'motivation' | 'closing' }
  /** Proposed by the model, and not marked as read. */
    | { kind: 'unread' }
  /** Longer than its page. */
    | { kind: 'overflow', lines: number }

/** What the rules read of a letter. */
export interface LetterToCheck extends LetterText {
  recipient: string[]
  draftedByModel: boolean
  reviewed: boolean
}

/**
 * Finds what keeps a letter from leaving (Spec 26). Its export asks for none; the copy of its text into an e-mail, which
 * has no page, ignores `overflow`.
 * @param letter The letter.
 * @param extraLines How many lines go over the page, measured on the page itself.
 * @returns What is wrong; nothing when the letter is ready.
 */
export function letterIssues(letter: LetterToCheck, extraLines = 0): LetterIssue[] {
  const { subject, greeting, paragraphs, closing, recipient } = letter
  const fields = { subject, greeting, motivation: paragraphs[LETTER_PARTS.indexOf('motivation')] ?? '', closing }
  const issues: LetterIssue[] = [...recipient, subject, greeting, ...paragraphs, closing]
    .flatMap(text => text.match(/\[[^[\]]*\]/g) ?? []).map(text => ({ kind: 'bracket', text }))
  for (const [field, text] of Object.entries(fields)) {
    if (!text.trim()) issues.push({ kind: 'empty', field: field as keyof typeof fields })
  }
  if (letter.draftedByModel && !letter.reviewed) issues.push({ kind: 'unread' })
  if (extraLines > 0) issues.push({ kind: 'overflow', lines: extraLines })
  return issues
}
