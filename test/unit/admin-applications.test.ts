import { describe, expect, it } from 'vitest'
import { nextActionText, positionText, sendingText } from '../../app/utils/adminApplications'
import { APPLICATION_OUTCOMES, APPLICATION_STATUSES, CONTRACTS, SENDING_WAYS } from '../../shared/admin/vocabulary'
import { translate, wordsOn } from './adminWords'

const words = wordsOn('2026-12-21')

it('has a text for every value of the lists', () => {
  for (const status of APPLICATION_STATUSES) expect(translate(`admin.applications.status.${status}`) && translate(`admin.applications.filter.${status}`)).toBeTruthy()
  for (const outcome of APPLICATION_OUTCOMES) expect(translate(`admin.applications.outcome.${outcome}`)).toBeTruthy()
  for (const contract of CONTRACTS) expect(translate(`admin.applications.contract.${contract}`)).toBeTruthy()
  for (const way of SENDING_WAYS) expect(translate(`admin.applications.way.${way}`)).toBeTruthy()
})

describe('a line of the list', () => {
  it('says the position with what is known of it', () => {
    expect(positionText({ company: 'Entreprise A', place: 'Nantes', contract: 'cdi' }, words)).toBe('Entreprise A · Nantes · CDI')
    expect(positionText({ company: 'Entreprise A', place: null, contract: null }, words)).toBe('Entreprise A')
  })

  it('says when and how it left', () => {
    const sentAt = '2026-12-06T09:00'
    expect(sendingText({ sentAt: null, sentVia: null, followUps: 0 }, words)).toBe('Pas encore')
    expect(sendingText({ sentAt, sentVia: 'site-mail', followUps: 1 }, words)).toBe('06/12 · e-mail du site · 1 relance')
    expect(sendingText({ sentAt, sentVia: null, followUps: 2 }, words)).toBe('06/12 · 2 relances')
  })

  it.each([
    ['Relancer · depuis le 15/12', 'Relancer', '2026-12-15T00:00'],
    ['Relancer · aujourd’hui', 'Relancer', '2026-12-21T00:00'],
    ['Visio · aujourd’hui à 10:00', 'Visio', '2026-12-21T10:00'],
    ['Relancer le 28/12', 'Relancer', '2026-12-28T00:00'],
    ['Visio le 06/01 à 10:00', 'Visio', '2027-01-06T10:00'],
    ['Proposer un créneau', 'Proposer un créneau', null],
    ['Aucune', null, null],
  ])('says “%s”', (text, nextAction, nextActionAt) => {
    expect(nextActionText({ status: 'sent', outcome: null, nextAction, nextActionAt }, words)).toBe(text)
  })

  it('says how a closed application ended', () => {
    expect(nextActionText({ status: 'closed', outcome: 'no-answer', nextAction: 'Relancer', nextActionAt: '2026-12-15T00:00' }, words)).toBe('Sans réponse')
  })
})
