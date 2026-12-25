import { describe, expect, it } from 'vitest'
import type { ContactSheet } from '../../shared/admin/contactRows'
import { contactFailure, exportName, FULL_NAME, historyLines, lastMailText, splitName } from '../../app/utils/adminContacts'
import { translate, wordsOn } from './adminWords'

const words = wordsOn('2026-12-21')

const SHEET = {
  firstName: 'Camille', lastName: 'Martin', createdAt: '2026-12-08T09:03:00+01:00',
  applications: [{ id: 'a', status: 'sent', sentAt: '2026-12-08T09:12:00+01:00', followUps: 0, lastFollowUpAt: null }],
  mails: [{ id: 'm', template: 'first-contact', subject: 'Chef de projet IT', sentAt: '2026-12-08T09:12:00+01:00' }],
  letters: [{ id: 'l', state: 'draft', style: 'site', jobTitle: 'Chef de projet IT', updatedAt: '2026-12-21T09:20:00+01:00' }],
} as unknown as ContactSheet

describe('the name typed in one field', () => {
  it.each([['Camille Martin', 'Camille', 'Martin'], ['  Anne  Le Goff ', 'Anne', 'Le Goff'], ['Jean-Pierre Roux', 'Jean-Pierre', 'Roux']])('parts “%s”', (name, firstName, lastName) => {
    expect(name).toMatch(new RegExp(`^(?:${FULL_NAME})$`, 'v'))
    expect(splitName(name)).toEqual({ firstName, lastName })
  })

  it('needs two words', () => {
    expect('Camille ').not.toMatch(new RegExp(`^(?:${FULL_NAME})$`, 'v'))
  })
})

it('says the last e-mail', () => {
  expect(lastMailText({ lastMail: 'thank-you', lastMailAt: '2026-12-18T09:00:00+01:00' }, words)).toBe('Merci · 18/12')
  expect(lastMailText({ lastMail: null, lastMailAt: null }, words)).toBe('Aucun')
})

it('says why an address is refused, and nothing more for somebody who objected', () => {
  expect(contactFailure({ status: 409 }, translate)).toBe('Cette adresse est déjà dans le carnet.')
  expect(contactFailure({ status: 422 }, translate)).toBe('Cette adresse ne peut pas être ajoutée.')
  expect(contactFailure({ status: 500 }, translate)).toBeUndefined()
})

describe('the history', () => {
  const now = new Date('2026-12-21T09:30:00+01:00')

  it('is the newest first, under what is proposed', () => {
    expect(historyLines(SHEET, now, words).map(({ title, text }) => [title, text])).toEqual([
      ['Relance proposée', 'Sept jours sans réponse : tu peux relancer (1 relance sur 2).'],
      ['Lettre de motivation en brouillon', '21/12/2026 à 09:20 · Chef de projet IT, style du site'],
      ['Premier contact envoyé', '08/12/2026 à 09:12 · « Chef de projet IT »'],
      ['Contact créé', '08/12/2026 à 09:03'],
    ])
  })

  it('leads to the application that waits, and proposes nothing for the others', () => {
    const [application] = SHEET.applications
    const applications = [{ ...application!, id: 'b', status: 'closed' as const }, { ...application!, followUps: 2, lastFollowUpAt: '2026-12-10T09:00:00+01:00' }]
    const proposals = historyLines({ ...SHEET, applications }, now, words).filter(({ proposal }) => proposal)
    expect(proposals).toMatchObject([{ title: 'Clôture proposée', proposal: 'closing', to: '/admin/candidatures/a' }])
  })
})

it('names the file of an export after the person', () => {
  expect(exportName({ firstName: 'Yaël', lastName: 'Le Fort' })).toBe('contact-yael-le-fort.json')
  expect(exportName({ firstName: '李', lastName: '小龍' })).toBe('contact-export.json')
})
