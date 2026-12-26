import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { findDegreeClaims, findMarkers, readContent } from '../../modules/content-guard/guard'
import type { Step } from '../../shared/content/path'
import { checkReferences, contentSchemas, type Content } from '../../shared/content/schemas'
import { buildCv, type CvDocument } from '../../shared/cv/buildCv'
import { CV_FILES, type CvLength, type CvLocale } from '../../shared/cv/files'
import { cvWords, inLine } from '../../shared/cv/words'

const { content: real } = readContent('.')

/**
 * The real content with a path of its own, for a rule that the real one does not show.
 * @param steps The steps, over the smallest valid one.
 * @returns The content.
 */
function withSteps(steps: (Partial<Step> & { id: string })[]): Content {
  const path = steps.map(step => ({ kind: 'job', title: { fr: step.id, en: step.id }, start: '2020-01', it: false, highlight: false, hidden: false, ...step }) as Step)
  return { ...real, path: { path } }
}

/**
 * Builds a CV of the site style.
 * @param length One page or full.
 * @param content The content, the real one by default.
 * @param locale The language.
 * @returns The CV.
 */
const cv = (length: CvLength, content = real, locale: CvLocale = 'fr'): CvDocument =>
  buildCv(content, { style: 'site', length, locale, builtOn: '2026-12-25' })

/**
 * A text in both languages, for the test content.
 * @param text The text.
 * @returns The same text twice.
 */
const both = (text: string) => ({ fr: text, en: text })

describe('the photo (Spec 23)', () => {
  it('is on the style of the site only, once cv.yaml names it', () => {
    const content = { ...real, cv: { ...real.cv, photo: '/about/portrait.webp' } }
    expect(cv('full', content).photo).toEqual({ image: '/about/portrait.webp', alt: 'Portrait : Arthur Hamelin' })
    expect(buildCv(content, { style: 'ats', length: 'full', locale: 'fr', builtOn: '2026-12-25' }).photo).toBeNull()
    expect(cv('full', { ...real, cv: { ...real.cv, photo: null } }).photo).toBeNull()
  })
})

describe('the eight files (Spec 23)', () => {
  it('have the names of the table', () => {
    expect(CV_FILES.map(file => file.fileName)).toEqual([
      'arthur-hamelin-cv-fr.pdf', 'arthur-hamelin-cv-complet-fr.pdf', 'arthur-hamelin-cv-ats-fr.pdf', 'arthur-hamelin-cv-ats-complet-fr.pdf',
      'arthur-hamelin-cv-en.pdf', 'arthur-hamelin-cv-full-en.pdf', 'arthur-hamelin-cv-ats-en.pdf', 'arthur-hamelin-cv-ats-full-en.pdf',
    ])
    expect(new Set(CV_FILES.map(file => file.id)).size).toBe(8)
  })

  it('never call the engineering course a degree while it is not awarded', () => {
    expect(real.path.path.find(step => step.id === 'polytech-nantes')?.awarded).toBeUndefined()
    expect(findDegreeClaims(real)).toEqual([])
    for (const file of CV_FILES) {
      const studies = buildCv(real, { ...file, builtOn: '2026-12-25' }).education
      expect(studies.find(entry => entry.id === 'polytech-nantes')?.degree).toBe(false)
      expect(studies.find(entry => entry.id === 'iut-nantes')?.degree).toBe(true)
    }
  })

  it('stop the build when a text claims an unconfirmed degree, and let a confirmed one through', () => {
    const claimed = both('Diplôme d’ingénieur')
    expect(findDegreeClaims(withSteps([{ id: 'school', kind: 'education', title: claimed }]))).toHaveLength(1)
    expect(findDegreeClaims(withSteps([{ id: 'school', kind: 'education', title: claimed, awarded: true }]))).toEqual([])
    expect(findDegreeClaims({ ...real, cv: { ...real.cv, headline: both('Ingénieur diplômé') } })).toHaveLength(1)
  })
})

describe('the one-page rules', () => {
  const steps = [
    { id: 'main', highlight: true, it: true, details: { fr: ['a', 'b', 'c', 'd'], en: ['a', 'b', 'c', 'd'] }, summary: both('told'), keywords: { fr: ['Nuxt'], en: ['Nuxt'] }, start: '2024-01', end: 'present' },
    { id: 'recent', highlight: true, it: true, summary: both('told'), start: '2025-01', end: 'present' },
    { id: 'business', kind: 'business' as const, start: '2023-06', end: 'present', place: { city: 'Nantes', country: 'FR' } },
    { id: 'other', it: true, details: { fr: ['a'], en: ['a'] }, start: '2023-01', end: '2023-03', organization: { name: 'Isilog' }, place: { city: 'Nantes', country: 'FR' } },
    { id: 'aside', start: '2022-01' },
    { id: 'food', kind: 'student-job' as const, start: '2020-09', end: '2022-05', organization: { name: 'Jules' } },
    { id: 'factory', kind: 'student-job' as const, start: '2023-09', short: { fr: 'Intérim', en: 'Temp work' } },
  ]

  it('1. gives the highlighted steps three details, or their summary while they have none', () => {
    const [recent, main] = cv('one-page', withSteps(steps)).experience
    expect(recent).toMatchObject({ id: 'recent', brief: false, paragraphs: ['told'], bullets: [] })
    expect(main).toMatchObject({ id: 'main', brief: false, current: true, paragraphs: [], bullets: ['a', 'b', 'c'], keywords: ['Nuxt'], dates: '01/2024 – aujourd’hui' })
  })

  it('2. keeps the other steps in IT, then his own business, to one line', () => {
    const lines = cv('one-page', withSteps(steps)).experience.slice(2, 4)
    expect(lines).toMatchObject([
      { id: 'other', brief: true, bullets: [], place: 'Isilog, Nantes', dates: '01/2023 – 03/2023' },
      { id: 'business', brief: true, place: 'À mon compte, Nantes' },
    ])
  })

  it('3. groups the student jobs on one line with their years', () => {
    const { experience } = cv('one-page', withSteps(steps))
    expect(experience).toHaveLength(5)
    expect(experience[4]).toMatchObject({ title: 'Emplois étudiants', place: 'Jules, intérim', dates: '09/2020 – 09/2023', brief: true })
  })

  it('4. gives the studies one line each, with the keywords of the highest', () => {
    const { education, educationKeywords } = cv('one-page')
    expect(education.map(entry => entry.id)).toEqual(['polytech-nantes', 'iut-nantes', 'baccalaureate'])
    expect(education.every(entry => entry.brief)).toBe(true)
    expect(education.map(entry => entry.place)).toEqual(['Polytech Nantes', 'IUT de Nantes', 'Lycée La Colinière, Nantes'])
    expect(educationKeywords).toContain('IA')
  })

  it('5. keeps the first three projects', () => {
    const { projects } = cv('one-page')
    expect(projects.map(project => project.id)).toEqual(real.projects.projects.slice(0, 3).map(project => project.id))
    expect(projects[0]).toMatchObject({ title: 'MonOrga', summary: '' })
    expect(projects[0]!.stack).toContain('GitLab CI/CD')
  })

  it('6. gives the note, then the families, the tools in their file order', () => {
    const { skillsNote, skills } = cv('one-page', { ...real, cv: { ...real.cv, onePage: { ...real.cv.onePage, skills: ['vue', 'typescript', 'nuxt'] } } })
    expect(skillsNote).toMatch(/paradigmes/)
    expect(skills).toEqual([
      { id: 'languages', label: 'Langages', tools: ['TypeScript'] },
      { id: 'frameworks', label: 'Frameworks', tools: ['Nuxt', 'Vue.js'] },
    ])
  })

  it('7. gives the languages and the interests', () => {
    const { languages, interests } = cv('one-page')
    expect(languages[0]).toEqual({ name: 'Français', level: 'langue maternelle' })
    expect(interests).toEqual(['Voile', 'sports de combat', 'escalade', 'entrepreneuriat', 'DJ'])
  })

  it('gives way to the choices of cv.yaml', () => {
    const onePage = { bullets: 1, steps: ['main', 'other'], projects: ['cashba', 'monorga'], skills: [] }
    const { experience, projects } = cv('one-page', { ...withSteps(steps), cv: { ...real.cv, onePage } })
    expect(experience.map(entry => [entry.id, entry.bullets.length])).toEqual([['main', 1], ['other', 0]])
    expect(projects.map(project => project.id)).toEqual(['cashba', 'monorga'])
  })
})

describe('the full version', () => {
  it('holds every step, the latest first, with all it says', () => {
    const { experience, education } = cv('full')
    expect(experience.map(entry => entry.id)).toEqual(['enedis-project-manager', 'lifespanningrx', 'dj', 'enedis-apprentice', 'warehouse-temp', 'isilog', 'castorama', 'jules-and-john'])
    expect(experience.find(entry => entry.id === 'enedis-apprentice')).toMatchObject({ brief: false, bullets: { length: 6 }, paragraphs: { length: 1 } })
    expect(education.find(entry => entry.id === 'polytech-nantes')?.paragraphs).toHaveLength(2)
  })

  it('holds every project and every tool, whatever the one-page choices', () => {
    const { projects, skills } = cv('full')
    expect(projects).toHaveLength(real.projects.projects.length)
    expect(projects.every(project => project.summary)).toBe(true)
    expect(skills.flatMap(family => family.tools)).toHaveLength(real.skills.skills.length)
  })
})

describe('what cv.yaml may hold', () => {
  it('says when he is available, from the content', () => {
    expect(cv('one-page').availability).toBe('Disponible à partir du 2 avril 2027 : CDI, CDD, freelance, intérim.')
    expect(cv('one-page', real, 'en').availability).toBe('Available from 2 April 2027: permanent, fixed-term, freelance, temping.')
    const later = buildCv(real, { style: 'ats', length: 'full', locale: 'fr', builtOn: '2027-05-01' })
    expect(later.availability).toBe('Disponible dès maintenant : CDI, CDD, freelance, intérim.')
  })

  it('reports a placeholder, which fails the strict build', () => {
    const content = { cv: { ...real.cv, headline: { fr: '[TO PROVIDE]', en: 'Done' } } } as unknown as Content
    expect(findMarkers(content, '/nowhere')).toEqual(['content/cv.yaml: headline.fr'])
  })

  it('refuses an unknown id and a note too long for its line', () => {
    const onePage = { ...real.cv.onePage, steps: ['nowhere'], projects: [], skills: ['cobol'] }
    expect(checkReferences({ ...real, cv: { ...real.cv, onePage } })).toEqual([
      'content/cv.yaml: onePage.steps.0: unknown step "nowhere"',
      'content/cv.yaml: onePage.skills.0: unknown skill "cobol"',
    ])
    expect(contentSchemas.cv.safeParse({ ...real.cv, skillsNote: both('x'.repeat(111)) }).success).toBe(false)
  })
})

describe('the words of the CVs', () => {
  it('name the families of tools as the site does', () => {
    for (const locale of ['fr', 'en'] as const) {
      const site = JSON.parse(readFileSync(`i18n/locales/${locale}.json`, 'utf8'))
      expect(cvWords(locale).groups).toEqual(site.skillSection.groups)
    }
  })

  it('lower a label inside a line, but not an acronym', () => {
    expect(['Sports de combat', 'Intérim', 'DJ', 'PWA mobile', 'MonOrga'].map(inLine)).toEqual(['sports de combat', 'intérim', 'DJ', 'PWA mobile', 'MonOrga'])
  })
})
