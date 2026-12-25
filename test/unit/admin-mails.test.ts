import { describe, expect, it } from 'vitest'
import { actionAfter, mailChecks } from '../../app/utils/adminMails'
import { addDays, dayField } from '../../app/utils/adminFields'
import type { MailRefusal } from '../../shared/admin/mails'
import { translate } from './adminWords'

/**
 * Reads the checks of a draft.
 * @param refusals What stops it.
 * @param left How many e-mails can still leave.
 * @returns A line per check.
 */
const checks = (refusals: MailRefusal[], left = 18) => mailChecks(refusals, left, translate).map(({ look, text }) => `${look}: ${text}`)

describe('mailChecks', () => {
  it('writes those of the board', () => {
    expect(checks([])).toEqual(['done: Adresse valide, aucune opposition connue.', 'done: Aucun champ entre crochets dans le message.', 'plain: Il reste 18 e-mails aujourd’hui.'])
  })

  it('warns of whatever is in the way, the person first', () => {
    expect(checks(['objected', 'placeholder', 'cv'])).toEqual([
      'warning: Cette personne a demandé à ne plus recevoir tes e-mails.', 'warning: Il reste un champ entre crochets dans le message.',
      'warning: Il manque le CV, dans la langue de l’e-mail.', 'plain: Il reste 18 e-mails aujourd’hui.',
    ])
  })
})

it('actionAfter proposes a follow-up, then the last one, then nothing; thanks change nothing', () => {
  const inAWeek = addDays(dayField(), 7)
  expect(actionAfter('first-contact', 0, translate).nextAction).toBe('Relancer')
  expect(actionAfter('follow-up', 0, translate).nextAction).toBe('Dernière relance')
  expect(dayField(actionAfter('follow-up', 0, translate).nextActionAt!)).toBe(inAWeek)
  expect(actionAfter('follow-up', 1, translate)).toEqual({ nextAction: null, nextActionAt: null })
  expect(actionAfter('thank-you', 0, translate)).toEqual({})
})
