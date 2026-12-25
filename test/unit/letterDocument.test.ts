import { describe, expect, it } from 'vitest'
import { letterFacts, letterSender } from '../../server/utils/letterContent'
import type { LetterContent } from '../../server/utils/letterContent'
import { bracketPieces, letterDay, letterFileName, letterMoment, letterPlaceAndDate, printedParagraphs, subjectInLine } from '../../shared/admin/letterDocument'
import content from '../server/mailContent'

// What the page of a letter says besides what he types (Spec 26).

describe('the date of a letter', () => {
  it('follows the conventions of its language, in Paris', () => {
    const lateEvening = new Date('2026-12-31T23:30:00Z')
    expect(letterPlaceAndDate('Nantes', lateEvening, 'fr')).toBe('Nantes, le 1er janvier 2027')
    expect(letterPlaceAndDate('Nantes', lateEvening, 'en')).toBe('Nantes, 1 January 2027')
    expect(letterDay(new Date('2026-12-21T09:00:00Z'), 'fr')).toBe('21 décembre 2026')
  })

  it('is that of the export once it left', () => {
    const now = new Date('2026-12-25T10:00:00Z')
    expect(letterMoment({ state: 'draft', exportedAt: '2026-12-21T10:00:00Z' }, now)).toBe(now)
    expect(letterMoment({ state: 'sent', exportedAt: '2026-12-21T10:00:00Z' }, now)).toEqual(new Date('2026-12-21T10:00:00Z'))
  })
})

describe('the text of a letter', () => {
  it('starts a paragraph at a blank line and keeps the other line breaks', () => {
    expect(printedParagraphs(' Un\ndeux\n \n\n trois \n')).toEqual(['Un\ndeux', 'trois'])
    expect(printedParagraphs(' \n ')).toEqual([])
  })

  it('shows the fields still to fill', () => {
    expect(bracketPieces('Chez [entreprise], en [mois].')).toEqual([
      { text: 'Chez ', isField: false }, { text: '[entreprise]', isField: true }, { text: ', en ', isField: false }, { text: '[mois]', isField: true }, { text: '.', isField: false },
    ])
    expect(bracketPieces('')).toEqual([])
  })

  it('continues “Objet :” with a small letter', () => {
    expect(subjectInLine(' Candidature au poste ')).toBe('candidature au poste')
    expect(subjectInLine('IT, candidature')).toBe('IT, candidature')
  })
})

it('names the file in lower case, without accents', () => {
  expect(letterFileName({ language: 'fr', company: 'Société d’Énergie & Cœur', jobTitle: 'Chef de projet IT (H/F)' })).toBe('arthur-hamelin-lettre-societe-d-energie-coeur-chef-de-projet-it-h-f')
  expect(letterFileName({ language: 'en', company: 'Company A', jobTitle: 'IT project manager' })).toBe('arthur-hamelin-cover-letter-company-a-it-project-manager')
})

describe('the facts of his path', () => {
  const now = new Date('2026-12-21T09:00:00Z')

  it('put forward his job, his studies, when he is available and his first project', () => {
    const facts = letterFacts(content, 'fr', now)
    expect(facts.slice(0, 3)).toEqual([
      { text: 'Chef de projet chez Enedis, à Nantes, depuis novembre 2026', file: 'path.yaml' },
      { text: 'Formation d’ingénieur en informatique, spécialité IDIA (Data & IA), Polytech Nantes', file: 'path.yaml' },
      { text: 'Disponible à partir du 2 avril 2027', file: 'availability.yaml' },
    ])
    expect(facts[3]!.file).toBe('projects.yaml')
    expect(facts[3]!.text).toMatch(/^MonOrga : l’organisation/)
    expect(facts.map(({ text }) => text)).toContain('Software Engineer Intern chez LifespanningRx, à Miami (août 2025 à octobre 2025)')
    // Every step and every project, once.
    expect(new Set(facts.map(({ text }) => text)).size).toBe(content.path.path.filter(step => !step.hidden).length + content.projects.projects.length + 1)
  })

  it('are in the language of the letter, and say when he is available now', () => {
    expect(letterFacts(content, 'en', now)[0]!.text).toBe('Project manager at Enedis, in Nantes, since November 2026')
    expect(letterFacts(content, 'en', new Date('2027-05-01'))[2]!.text).toBe('Available now')
  })

  it('leave out a date that is not written yet', () => {
    const waiting: LetterContent = { ...content, availability: { ...content.availability, until: '[TO PROVIDE]' } }
    expect(letterFacts(waiting, 'fr', now).some(({ file }) => file === 'availability.yaml')).toBe(false)
  })
})

it('signs with public addresses only', () => {
  expect(Object.keys(letterSender(content, 'fr'))).toEqual(['name', 'role', 'city', 'email'])
})
