import { describe, expect, it } from 'vitest'
import { nextStep } from '../../app/utils/adminApplicationNext'
import type { ApplicationSheet, ApplicationStep } from '../../shared/admin/applicationRows'
import { wordsOn } from './adminWords'

const NOW = new Date('2026-12-21T09:14:00+01:00')
const CAMILLE = { id: 'camille', name: 'Camille Martin', role: null, isMain: true }

/**
 * Makes a step of the trail.
 * @param type Its type.
 * @param happensAt Its date.
 * @param values What else it holds.
 * @returns The step.
 */
const step = (type: ApplicationStep['type'], happensAt: string, values: Partial<ApplicationStep> = {}): ApplicationStep =>
  ({ id: `${type} ${happensAt}`, type, happensAt, status: null, interviewFormat: null, contact: null, note: null, isByMail: false, ...values })

/**
 * Asks what an application needs next.
 * @param sheet What the application holds.
 * @returns The card of its sheet.
 */
const next = (sheet: Partial<ApplicationSheet>) =>
  nextStep({ id: 'a', company: 'Entreprise A', status: 'sent', sentAt: null, sentVia: null, nextAction: null, outcome: null, letter: null, people: [], steps: [], ...sheet } as unknown as ApplicationSheet, NOW, wordsOn('2026-12-21'))

describe('what an application asks for next', () => {
  it('asks for the letter, then for the sending', () => {
    expect(next({ status: 'to-prepare' })).toMatchObject({ title: 'Écrire ta lettre', why: 'Tu n’as encore rien envoyé à Entreprise A.', primary: { act: 'letter' }, other: { label: 'Je l’ai déjà envoyée', act: 'mark:sent' } })
    expect(next({ status: 'to-prepare', letter: { id: 'l', state: 'draft', style: 'site', updatedAt: '2026-12-20T09:00:00+01:00' } })).toMatchObject({ title: 'Envoyer ta candidature', primary: { label: 'Écrire l’e-mail', act: 'compose' } })
  })

  it('waits for seven days, and says until when', () => {
    expect(next({ sentAt: '2026-12-16T09:00:00+01:00' })).toMatchObject({ title: 'En attente de leur réponse', why: 'Tu pourras relancer le 23/12.', isCalm: true, primary: { act: 'mark:answered' } })
  })

  it('proposes the follow-up written here when it left from here to someone', () => {
    const sent = { sentAt: '2026-12-08T09:12:00+01:00', people: [CAMILLE] }
    expect(next({ ...sent, sentVia: 'site-mail' })).toMatchObject({ title: 'Relancer Camille Martin', why: 'Envoyée il y a 13 jours, toujours sans réponse.', isLate: true, primary: { label: 'Préparer la relance', act: 'compose' }, other: { act: 'mark:answered' } })
    expect(next({ ...sent, sentVia: 'form' }).primary).toMatchObject({ label: 'J’ai relancé', act: 'note' })
    expect(next({ ...sent, sentVia: 'site-mail', people: [] })).toMatchObject({ title: 'Relancer Entreprise A', primary: { act: 'note' } })
  })

  it('proposes a last follow-up, then the end, and no third', () => {
    const sent = { sentAt: '2026-11-20T00:00:00+01:00' }
    expect(next({ ...sent, steps: [step('follow-up', '2026-12-13T00:00:00+01:00')] })).toMatchObject({ title: 'Relancer une dernière fois', why: 'Relancée il y a 8 jours, toujours sans réponse.' })
    expect(next({ ...sent, steps: [step('follow-up', '2026-12-10T00:00:00+01:00'), step('follow-up', '2026-12-01T00:00:00+01:00')] })).toMatchObject({ title: 'Toujours sans nouvelles de Entreprise A', primary: { label: 'Terminer', act: 'mark:closed' } })
  })

  it('asks for an answer once they wrote, with his own words when he noted some', () => {
    expect(next({ status: 'answered', people: [CAMILLE] })).toMatchObject({ title: 'Répondre', why: 'Camille Martin t’a répondu. À toi de jouer.', primary: { label: 'Écrire', act: 'compose' }, other: { act: 'interview' } })
    expect(next({ status: 'answered', nextAction: 'Proposer un créneau' }).title).toBe('Proposer un créneau')
    expect(next({ status: 'offer' })).toMatchObject({ title: 'Donner ta réponse', other: { act: 'mark:closed' } })
  })

  it('stands back before an interview, and asks for a word after it', () => {
    const coming = step('interview', '2027-01-06T10:00:00+01:00', { interviewFormat: 'video', contact: 'Dominique Leroy' })
    const past = step('interview', '2026-12-18T10:00:00+01:00')
    expect(next({ status: 'interview', steps: [coming, past] })).toMatchObject({ title: 'Entretien en visio le 06/01 à 10:00', why: 'Avec Dominique Leroy.', isCalm: true, primary: { act: 'mark:offer' } })
    expect(next({ status: 'interview', steps: [past] })).toMatchObject({ title: 'Faire le point après l’entretien', why: 'L’entretien a eu lieu le 18/12.', primary: { act: 'compose' } })
  })

  it('says how a closed application ended', () => {
    expect(next({ status: 'closed', outcome: 'refused' })).toMatchObject({ title: 'Candidature terminée', why: 'Refusée.', isCalm: true })
  })
})
