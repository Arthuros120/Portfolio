import { describe, expect, it } from 'vitest'
import { letterIssues } from '../../shared/admin/letterIssues'
import type { LetterToCheck } from '../../shared/admin/letterIssues'
import { copyLetter, fillBlock, letterRecipient, letterSubject, startLetter } from '../../shared/admin/letterStart'
import { LETTER_BOUNDS } from '../../shared/admin/letterRows'

// What a letter starts from, and what keeps it from leaving (Spec 26).

const READY: LetterToCheck = {
  recipient: ['Camille Martin', 'Entreprise A'], subject: 'Candidature au poste de chef de projet IT', greeting: 'Madame, Monsieur,',
  paragraphs: ['Accroche.', '', 'Motivation.', ''], closing: 'Cordialement.', draftedByModel: false, reviewed: false,
}
const APPLICATION = { jobTitle: 'Chef de projet IT', company: 'Entreprise A', place: 'Nantes', kind: 'offer', offerReference: null } as const

describe('letterIssues', () => {
  it('finds nothing in a letter that is ready, even without a path or a conclusion', () => {
    expect(letterIssues(READY)).toEqual([])
  })

  it('names each field in brackets, wherever it is', () => {
    const letter = { ...READY, recipient: ['[destinataire]'], paragraphs: ['Chez [entreprise], [ton lien avec le métier].', '', 'Oui.', ''] }
    expect(letterIssues(letter)).toEqual(['[destinataire]', '[entreprise]', '[ton lien avec le métier]'].map(text => ({ kind: 'bracket', text })))
  })

  it('names each field that is missing', () => {
    const letter = { ...READY, subject: ' ', greeting: '', paragraphs: ['Accroche.', 'Parcours.', '\n', 'Conclusion.'], closing: '' }
    expect(letterIssues(letter)).toEqual(['subject', 'greeting', 'motivation', 'closing'].map(field => ({ kind: 'empty', field })))
    expect(letterIssues({ ...READY, paragraphs: [] })).toEqual([{ kind: 'empty', field: 'motivation' }])
  })

  it('asks to read what the model wrote, and to fit in a page', () => {
    expect(letterIssues({ ...READY, draftedByModel: true })).toEqual([{ kind: 'unread' }])
    expect(letterIssues({ ...READY, draftedByModel: true, reviewed: true })).toEqual([])
    expect(letterIssues(READY, 3)).toEqual([{ kind: 'overflow', lines: 3 }])
  })
})

describe('a new letter', () => {
  it('puts the job and the company in a base paragraph, and leaves its other fields', () => {
    expect(fillBlock('Le poste de [poste] chez [entreprise], [à dire].', APPLICATION)).toBe('Le poste de chef de projet IT chez Entreprise A, [à dire].')
    expect(fillBlock('Le poste de [poste] de [entreprise].', { jobTitle: 'Ingénieur', company: 'Agence $& E' })).toBe('Le poste d’ingénieur d’Agence $& E.')
  })

  it('writes the subject in the language of the letter, with the reference when it fits', () => {
    expect(letterSubject({ ...APPLICATION, offerReference: 'CP-12' }, 'fr')).toBe('Candidature au poste de chef de projet IT (réf. CP-12)')
    expect(letterSubject({ ...APPLICATION, kind: 'spontaneous' }, 'fr')).toBe('Candidature spontanée au poste de chef de projet IT')
    expect(letterSubject({ ...APPLICATION, jobTitle: 'IT project manager' }, 'en')).toBe('Application for the position of IT project manager')
    expect(letterSubject({ ...APPLICATION, jobTitle: 'x'.repeat(110), offerReference: 'R'.repeat(20) }, 'fr')).not.toContain('réf.')
    expect(letterSubject({ ...APPLICATION, jobTitle: 'x'.repeat(200) }, 'fr')).toHaveLength(LETTER_BOUNDS.subject)
  })

  it('writes the address, without a place that is not a city', () => {
    const person = { firstName: 'Camille', lastName: 'Martin', role: null }
    expect(letterRecipient(APPLICATION, person)).toEqual(['Camille Martin', 'Entreprise A', 'Nantes'])
    expect(letterRecipient({ company: 'Entreprise A', place: 'Télétravail' })).toEqual(['Entreprise A'])
  })

  it('takes the default paragraph of each part, in their order', () => {
    const letter = startLetter(APPLICATION, 'fr', [{ part: 'closing', text: 'Fin.' }, { part: 'opening', text: 'Chez [entreprise].' }])
    expect(letter.paragraphs).toEqual(['Chez Entreprise A.', '', '', 'Fin.'])
    expect(letter.greeting).toBe('Madame, Monsieur,')
    expect(startLetter(APPLICATION, 'en', []).closing).toBe('Yours sincerely,')
  })
})

describe('the copy of a letter', () => {
  const source = {
    ...APPLICATION, language: 'fr' as const, person: { firstName: 'Camille', lastName: 'Martin', role: null }, closing: 'Merci, Camille Martin.',
    paragraphs: ['Le poste de chef de projet IT chez Entreprise A.', 'Je suis chef de projet IT chez Entreprise A.', 'Entreprise A et le poste de chef de projet IT.', 'À bientôt chez Entreprise A.'],
  }
  const target = { ...APPLICATION, jobTitle: 'Ingénieur', company: 'Agence E' }

  it('changes the names of the first application, but not what he says of himself', () => {
    const copy = copyLetter(source, target)
    expect(copy.subject).toBe('Candidature au poste d’ingénieur')
    expect(copy.paragraphs).toEqual(['Le poste d’ingénieur chez Agence E.', source.paragraphs[1], 'Agence E et le poste de [poste].', 'À bientôt chez Agence E.'])
  })

  it('finds a name whatever its signs', () => {
    const jobTitle = 'Chef·fe de projet (H/F) - C++'
    const copy = copyLetter({ ...source, jobTitle, company: 'Jean-Yves & Co.', paragraphs: [`${jobTitle} chez Jean-Yves & Co.`, '', '', ''] }, target)
    expect(copy.paragraphs[0]).toBe('ingénieur chez Agence E')
  })

  it('leaves no trace of the first person', () => {
    expect(copyLetter({ ...source, paragraphs: ['Madame Martin,', 'Avec Camille MARTIN.', 'Martinique', 'Merci Camille.'] }, target)).toMatchObject({
      greeting: 'Madame, Monsieur,', closing: 'Merci, [destinataire].', paragraphs: ['Madame [destinataire],', 'Avec [destinataire] [destinataire].', 'Martinique', 'Merci [destinataire].'],
    })
  })
})
