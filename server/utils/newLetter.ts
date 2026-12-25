import { createError } from 'nuxt/server'
import type { NewLetter } from '../repositories/letters'

/**
 * Answers for a new letter.
 * @param letter What came of it.
 * @returns Its id; 404 for an unknown application, 409 when it already has a letter.
 */
export function newLetterAnswer(letter: NewLetter): { id: string } {
  if (letter === 'unknown') throw createError({ status: 404, message: 'Not found' })
  if (letter === 'taken') throw createError({ status: 409, message: 'This application has a letter' })
  return letter
}
