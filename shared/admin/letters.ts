import { z } from 'zod'
import { NO_NULL, requiredText } from './fields'
import { LETTER_BOUNDS } from './letterRows'
import { LANGUAGES, LETTER_PARTS, LETTER_STATES } from './vocabulary'

// What the routes of the letters accept (Spec 26). Read by the server alone, like applications.ts.

/** A new letter, or the copy of one: the application gives everything else. */
export const letterInput = z.strictObject({ applicationId: z.uuid() })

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
