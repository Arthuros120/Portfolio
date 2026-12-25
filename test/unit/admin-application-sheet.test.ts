import { describe, expect, it } from 'vitest'
import { cvText, trailLines } from '../../app/utils/adminApplicationSheet'
import type { ApplicationSheet, ApplicationStep } from '../../shared/admin/applicationRows'
import { translate, wordsOn } from './adminWords'

const NOW = new Date('2026-12-21T09:14:00+01:00')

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
 * Writes the trail of an application, a line per step.
 * @param sheet What the application holds.
 * @returns The lines.
 */
const trail = (sheet: Partial<ApplicationSheet>) =>
  trailLines({ status: 'sent', sentAt: null, kind: 'offer', letter: null, people: [], ...sheet } as ApplicationSheet, NOW, wordsOn('2026-12-21')).map(({ title, text }) => `${title}: ${text}`)

describe('trailLines', () => {
  it('writes the trail of the board', () => {
    expect(trail({
      sentVia: 'site-mail', sentAt: '2026-12-08T09:12:00+01:00', cvFile: 'site-one-page-fr', letter: { id: 'letter', state: 'draft', style: 'site', updatedAt: '2026-12-21T09:20:00+01:00' },
      steps: [step('sent', '2026-12-08T09:12:00+01:00', { contact: 'Camille Martin', isByMail: true }), step('created', '2026-12-08T09:03:00+01:00')],
    })).toEqual([
      'Relance proposée: Sept jours sans réponse : tu peux relancer (1 relance sur 2).',
      'Lettre de motivation en brouillon: 21/12/2026 à 09:20 · pas encore exportée',
      'Candidature envoyée: 08/12/2026 à 09:12 · e-mail du site à Camille Martin, avec le CV d’une page',
      'Offre repérée: 08/12/2026 à 09:03 · candidature créée, « À préparer »',
    ])
  })

  it('proposes to close after two follow-ups, and no third', () => {
    const steps = [step('follow-up', '2026-12-10T00:00:00+01:00'), step('follow-up', '2026-12-01T00:00:00+01:00')]
    expect(trail({ sentAt: '2026-11-20T00:00:00+01:00', steps })[0]).toBe('Clôture proposée: Deux relances, et toujours pas de réponse depuis sept jours.')
  })

  it('leads to the composer when the application left from here, and to nothing when it left elsewhere', () => {
    const steps = [step('sent', '2026-12-08T09:12:00+01:00', { isByMail: true, mailId: 'mail' })]
    const people = [{ id: 'camille', name: 'Camille Martin', role: null, isMain: true }]
    /**
     * Reads the lines of an application sent thirteen days ago.
     * @param sheet How it left.
     * @returns The lines.
     */
    const lines = (sheet: Partial<ApplicationSheet>) =>
      trailLines({ id: 'a', status: 'sent', sentAt: '2026-12-08T09:12:00+01:00', kind: 'offer', letter: null, steps, people, ...sheet } as ApplicationSheet, NOW, wordsOn('2026-12-21'))
    expect(lines({ sentVia: 'site-mail' })).toMatchObject([{ proposal: 'follow-up', compose: '/admin/candidatures/a/ecrire' }, { link: { to: '/admin/e-mails/mail' } }])
    expect(lines({ sentVia: 'form' })[0]).not.toHaveProperty('compose')
    expect(lines({ sentVia: 'site-mail', people: [] })[0]).not.toHaveProperty('compose')
  })

  it('tells the outcome on the last closing only, and names what is spontaneous', () => {
    expect(trail({
      status: 'closed', outcome: 'refused', kind: 'spontaneous',
      steps: [step('closed', '2026-12-20T10:00:00+01:00'), step('status-changed', '2026-12-19T10:00:00+01:00', { status: 'sent' }), step('closed', '2026-12-18T10:00:00+01:00'), step('interview', '2026-12-17T10:00:00+01:00', { interviewFormat: 'phone' }), step('created', '2026-12-01T10:00:00+01:00')],
    })).toEqual([
      'Candidature close: 20/12/2026 à 10:00 · Refusée',
      'Statut changé: 19/12/2026 à 10:00 · de nouveau « Envoyée »',
      'Candidature close: 18/12/2026 à 10:00',
      'Entretien: 17/12/2026 à 10:00 · par téléphone',
      'Candidature créée: 01/12/2026 à 10:00 · « À préparer »',
    ])
  })
})

it('cvText names a CV', () => {
  expect(cvText('ats-full-en', translate)).toBe('Style sobre (ATS), complet, en anglais')
})
