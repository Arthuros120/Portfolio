import { z } from 'zod'
import { NO_NULL, requiredText } from './fields'
import { OFFER_BOUND } from './letterDrafting'
import { LETTER_BOUNDS } from './letterRows'
import { DOCUMENT_STYLES, LANGUAGES, LETTER_PARTS, LETTER_STATES } from './vocabulary'

// What the routes of the letters accept (Spec 26). Read by the server alone, like applications.ts.

/** A new letter, or the copy of one: the application gives everything else. */
export const letterInput = z.strictObject({ applicationId: z.uuid() })

/**
 * A text of a letter, kept as he types it: a draft may be empty, and a space at the end is a word to come.
 * @param length The most characters.
 * @returns The schema.
 */
const typedText = (length: number) => z.string().max(length).regex(NO_NULL)

/** What the editor saves: always the whole text. */
export const letterDraft = z.strictObject({
  style: z.enum(DOCUMENT_STYLES),
  language: z.enum(LANGUAGES),
  subject: typedText(LETTER_BOUNDS.subject),
  greeting: typedText(LETTER_BOUNDS.greeting),
  paragraphs: z.array(typedText(LETTER_BOUNDS.paragraph)).length(LETTER_PARTS.length),
  closing: typedText(LETTER_BOUNDS.closing),
})

/** The last change of the letter he had seen, so that nothing is written over a newer one. */
const readAt = z.iso.datetime().transform(moment => new Date(moment))

/** A save: the text, and the change of the letter it was typed over. */
export const letterSaving = letterDraft.extend({ readAt })

/** A first draft asked from the model: the offer it reads. */
export const letterDrafting = z.strictObject({ offer: requiredText(OFFER_BOUND), readAt })

/** Whether he read the draft of the model. */
export const letterReview = z.strictObject({ reviewed: z.boolean(), readAt })

/** No letter of this site is older: anything before is a mistake. */
const FIRST_DAY = new Date('2026-01-01T00:00:00Z')

/** The day he sent a letter himself. */
export const letterSending = z.strictObject({
  sentAt: z.iso.datetime().transform(moment => new Date(moment)).refine(date => date >= FIRST_DAY && date <= new Date(), 'Not a possible day'),
})

/** What the list is asked: a state, words of the job or of the company, and where the previous page ended. */
export const letterFilter = z.strictObject({
  state: z.enum(LETTER_STATES).optional(),
  search: z.string().trim().max(120).regex(NO_NULL).optional(),
  after: z.string().max(200).optional(),
})

/** A new base paragraph. */
export const letterBlockInput = z.strictObject({
  language: z.enum(LANGUAGES),
  part: z.enum(LETTER_PARTS),
  label: requiredText(LETTER_BOUNDS.blockLabel),
  text: requiredText(LETTER_BOUNDS.paragraph),
  isDefault: z.boolean(),
})

/** A change of a base paragraph: any of the fields. */
export const letterBlockPatch = letterBlockInput.partial()

export type LetterFilter = z.output<typeof letterFilter>
export type LetterBlockInput = z.output<typeof letterBlockInput>
export type LetterBlockPatch = z.output<typeof letterBlockPatch>
export type LetterDraftInput = z.output<typeof letterDraft>
