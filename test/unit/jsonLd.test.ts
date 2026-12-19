import { describe, expect, it } from 'vitest'
import { homeGraph, PERSON_ID, type GraphContent } from '../../shared/content/jsonLd'

/**
 * A small content set: one school, one job still running, one hidden step, a business and one project.
 * @returns The content the graph reads.
 */
function sample(): GraphContent {
  /**
   * A text in both languages, the French one marked as such.
   * @param value The English text.
   * @returns The localized text.
   */
  const both = (value: string) => ({ fr: `${value} (fr)`, en: value })
  return {
    profile: { name: 'Arthur Hamelin', role: both('Role'), location: both('Nantes'), summary: both('Summary') },
    contact: { email: '[TO PROVIDE]', intro: both('Intro'), subject: both('Subject'), body: both('Body') },
    social: { github: 'https://github.com/someone', linkedin: null, instagram: null },
    legal: {
      publisher: { name: 'A', status: both('S'), siret: '1', email: 'a@example.com', phone: '0', address: '[TO PROVIDE]' },
      director: 'A',
      host: { name: 'H', address: '[TO PROVIDE]', phone: '[TO PROVIDE]' },
      updated: '2026-12-19',
    },
    path: { path: [
      { id: 'school', kind: 'education', title: both('Degree'), organization: { name: 'School' }, start: '2021', end: '2023', awarded: true, it: false, highlight: false, hidden: false },
      { id: 'job', kind: 'job', title: both('Engineer'), organization: { name: 'Company', url: '[TO PROVIDE]' }, place: { city: 'Nantes', country: 'FR' }, start: '2024-01', end: 'present', it: true, highlight: false, hidden: false },
      { id: 'secret', kind: 'job', title: both('Hidden'), organization: { name: 'Nobody' }, start: '2020', it: false, highlight: false, hidden: true },
      { id: 'dj', kind: 'business', title: both('DJ'), start: '2025-01', end: 'present', keywords: { fr: ['a'], en: ['Sound', 'Sales'] }, it: false, highlight: false, hidden: false },
    ] },
    projects: { projects: [{ id: 'app', restricted: false, title: both('App'), summary: both('An app'), description: both('Long'), cover: 'waiting', stack: [], media: [] }] },
    skills: { skills: [{ id: 'vue', category: 'web', label: 'Vue', blurb: both('B'), icon: 'vue', projects: [] }] },
  } as GraphContent
}

describe('homeGraph', () => {
  const graph = homeGraph(sample(), 'en')
  const person = graph.find(node => node['@type'] === 'Person')!

  it('links the website, the locale profile page and the person by stable identifiers', () => {
    expect(graph.slice(0, 2)).toMatchObject([
      { '@type': 'WebSite', 'publisher': { '@id': PERSON_ID } },
      { '@type': 'ProfilePage', 'url': 'https://arthurhamelin.fr/en', 'mainEntity': { '@id': PERSON_ID } },
    ])
    expect(person).toMatchObject({ '@id': PERSON_ID, 'givenName': 'Arthur', 'familyName': 'Hamelin', 'jobTitle': 'Role', 'sameAs': ['https://github.com/someone'], 'knowsAbout': ['Vue'] })
  })

  it('maps the path by kind, skips hidden steps and leaves out ongoing end dates and markers', () => {
    expect(person.alumniOf).toEqual([{ '@type': 'OrganizationRole', 'startDate': '2021', 'endDate': '2023', 'roleName': 'Degree', 'alumniOf': { '@type': 'EducationalOrganization', 'name': 'School', 'url': undefined, 'address': undefined } }])
    expect(person.hasCredential).toMatchObject([{ '@type': 'EducationalOccupationalCredential', 'name': 'Degree' }])
    expect(person.worksFor).toEqual([{ '@type': 'EmployeeRole', 'startDate': '2024-01', 'endDate': undefined, 'roleName': 'Engineer', 'worksFor': { '@type': 'Organization', 'name': 'Company', 'url': undefined, 'address': { '@type': 'PostalAddress', 'addressLocality': 'Nantes', 'addressCountry': 'FR' } } }])
    expect(person.hasOccupation).toMatchObject([{ '@type': 'Role', 'startDate': '2025-01', 'hasOccupation': { '@type': 'Occupation', 'name': 'DJ', 'skills': 'Sound, Sales' } }])
    expect(person.email).toBeUndefined()
    expect(person.address).toBeUndefined()
    expect(JSON.stringify(graph)).not.toContain('Hidden')
  })

  it('makes each project a creative work by the person, in the page language', () => {
    expect(graph.at(-1)).toEqual({ '@type': 'CreativeWork', '@id': 'https://arthurhamelin.fr/#project-app', 'name': 'App', 'description': 'An app', 'url': 'https://arthurhamelin.fr/en?project=app', 'inLanguage': 'en', 'creator': { '@id': PERSON_ID } })
    expect(homeGraph(sample(), 'fr').at(-1)).toMatchObject({ name: 'App (fr)', url: 'https://arthurhamelin.fr?project=app' })
  })
})
