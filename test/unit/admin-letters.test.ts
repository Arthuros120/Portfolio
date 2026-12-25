import { describe, expect, it } from 'vitest'
import { lastGestureText, letterFailure } from '../../app/utils/adminLetters'
import { translate, wordsOn } from './adminWords'

// The sentences of the screen of the letters (Spec 26).

const words = wordsOn('2026-12-21')
const ROW = { state: 'draft', updatedAt: '2026-12-21T09:20:00', exportedAt: null, sentAt: null } as const

describe('lastGestureText', () => {
  it('gives the hour today, and the day before', () => {
    expect(lastGestureText(ROW, words)).toBe('Modifiée à 09:20')
    expect(lastGestureText({ ...ROW, updatedAt: '2026-12-20T09:20:00' }, words)).toBe('Modifiée le 20/12')
  })

  it('follows the state, not the last change', () => {
    const dates = { updatedAt: ROW.updatedAt, exportedAt: '2026-12-19T10:00:00', sentAt: '2026-12-21T00:00:00' }
    expect(lastGestureText({ ...dates, state: 'exported' }, words)).toBe('Exportée le 19/12')
    // A day without an hour, even today.
    expect(lastGestureText({ ...dates, state: 'sent' }, words)).toBe('Envoyée le 21/12')
  })
})

it('says when an application has a letter already', () => {
  expect(letterFailure({ status: 409 }, translate)).toBe('Cette candidature a déjà une lettre.')
  expect(letterFailure(new Error('network'), translate)).toBe('La lettre n’a pas été créée. Réessaie.')
})
