import { MARKERS } from './markers'
import type { Step } from './path'
import type { Content } from './schemas'
import { SITE_URL } from '../seo'

type Locale = 'fr' | 'en'
type Node = Record<string, unknown>

/** The content the graph is built from: every file but the ones that carry no structured data (Spec 06). */
export type GraphContent = Pick<Content, 'profile' | 'contact' | 'social' | 'legal' | 'path' | 'projects' | 'skills'>

/** The identifiers of Spec 06, the same in both locales. */
export const PERSON_ID = `${SITE_URL}/#person`
export const WEBSITE_ID = `${SITE_URL}/#website`

/**
 * A content value, or nothing while it is still a marker.
 * @param value A value of the content.
 * @returns The value, or undefined for a marker.
 */
function known<Value>(value: Value | undefined): Value | undefined {
  return typeof value === 'string' && (MARKERS as readonly string[]).includes(value) ? undefined : value
}

/**
 * The graph without any property still holding a marker: it states only what is known (Spec 06), and the
 * placeholder guard blocks a production build that would show a marker anyway (Spec 14).
 * @param value A node, a list or a value of the graph.
 * @returns The same, with every marker left out.
 */
function withoutMarkers(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutMarkers).filter(entry => entry !== undefined)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, withoutMarkers(entry)]))
  return known(value)
}

/**
 * The address of a step's organization: its city and country, never a postal address (Spec 06).
 * @param step A path step.
 * @returns A `PostalAddress`, or undefined when the step has no place.
 */
function placeOf(step: Step) {
  return step.place && { '@type': 'PostalAddress', 'addressLocality': step.place.city, 'addressCountry': step.place.country }
}

/**
 * The organization of a step: a school for education, an employer otherwise.
 * @param step A path step with an organization.
 * @param type `EducationalOrganization` or `Organization`.
 * @returns The organization node.
 */
function organizationOf(step: Step & { organization: NonNullable<Step['organization']> }, type: string): Node {
  return { '@type': type, 'name': step.organization.name, 'url': known(step.organization.url), 'address': placeOf(step) }
}

/**
 * The dates of a role: an ongoing step has no end date, a one-date milestone only its start (Spec 06).
 * @param step A path step.
 * @returns `startDate` and, when the step has ended, `endDate`.
 */
function datesOf(step: Step) {
  const end = step.end === 'present' ? undefined : known(step.end)
  return { startDate: known(step.start), endDate: end }
}

/**
 * Maps the rendered steps of the path onto the Person (Spec 06): education to `alumniOf` (and `hasCredential` once
 * awarded), jobs, internships and student jobs to `worksFor`, the business to `hasOccupation`.
 * @param path The path's steps.
 * @param locale The page's language.
 * @returns The Person's path properties.
 */
function pathProperties(path: Step[], locale: Locale) {
  const alumniOf: Node[] = []
  const hasCredential: Node[] = []
  const worksFor: Node[] = []
  const hasOccupation: Node[] = []
  for (const step of path.filter(entry => !entry.hidden)) {
    const title = step.title[locale]
    if (step.kind === 'business') {
      hasOccupation.push({ '@type': 'Role', ...datesOf(step), 'hasOccupation': {
        '@type': 'Occupation',
        'name': title,
        'description': step.summary?.[locale],
        'skills': step.keywords?.[locale].join(', '),
        'occupationLocation': step.place && { '@type': 'City', 'name': step.place.city },
      } })
      continue
    }
    if (!step.organization) continue
    const withOrganization = step as Step & { organization: NonNullable<Step['organization']> }
    if (step.kind === 'education') {
      const school = organizationOf(withOrganization, 'EducationalOrganization')
      alumniOf.push({ '@type': 'OrganizationRole', ...datesOf(step), 'roleName': title, 'alumniOf': school })
      if (step.awarded) hasCredential.push({ '@type': 'EducationalOccupationalCredential', 'name': title, 'recognizedBy': school })
    }
    else {
      worksFor.push({ '@type': 'EmployeeRole', ...datesOf(step), 'roleName': title, 'worksFor': organizationOf(withOrganization, 'Organization') })
    }
  }
  return { alumniOf, hasCredential, worksFor, hasOccupation }
}

/**
 * The postal address of the legal notice (Spec 17), the only place it is read from (Spec 06).
 * @param legal The legal content.
 * @param locale The page's language.
 * @returns A full `PostalAddress`, or undefined while the address is a marker.
 */
function postalAddress(legal: Content['legal'], locale: Locale) {
  const address = known(legal.publisher.address)
  if (!address || typeof address === 'string') return undefined
  return {
    '@type': 'PostalAddress',
    'streetAddress': address.street,
    'postalCode': address.postcode,
    'addressLocality': address.city,
    'addressCountry': address.country[locale],
  }
}

/**
 * The JSON-LD graph of a home page (Specs 06, 15): `WebSite`, the locale's `ProfilePage` and the `Person` with their
 * path, skills and projects, all read from the content files, in the page's language.
 * @param content The content files.
 * @param locale The page's language.
 * @returns The nodes of the page's `@graph`.
 */
export function homeGraph(content: GraphContent, locale: Locale): Node[] {
  const { profile, contact, social, legal, path, projects, skills } = content
  const pageUrl = locale === 'fr' ? SITE_URL : `${SITE_URL}/en`
  const [givenName, ...family] = profile.name.split(' ')
  const person: Node = {
    '@type': 'Person',
    '@id': PERSON_ID,
    'name': profile.name,
    givenName,
    'familyName': family.join(' ') || undefined,
    'jobTitle': profile.role[locale],
    'description': profile.summary[locale],
    'url': SITE_URL,
    'sameAs': [social.github, social.linkedin, social.instagram].filter(link => link != null),
    'knowsAbout': skills.skills.map(skill => skill.label),
    'knowsLanguage': ['fr', 'en'],
    'email': known(contact.email),
    'address': postalAddress(legal, locale),
    ...pathProperties(path.path, locale),
  }
  const works = projects.projects.map(project => ({
    '@type': 'CreativeWork',
    '@id': `${SITE_URL}/#project-${project.id}`,
    'name': project.title[locale],
    'description': project.summary[locale],
    'url': `${pageUrl}?project=${project.id}`,
    'inLanguage': locale,
    'creator': { '@id': PERSON_ID },
  }))
  return withoutMarkers([
    { '@type': 'WebSite', '@id': WEBSITE_ID, 'url': SITE_URL, 'name': profile.name, 'inLanguage': ['fr', 'en'], 'publisher': { '@id': PERSON_ID } },
    { '@type': 'ProfilePage', '@id': `${pageUrl}#profile-page`, 'url': pageUrl, 'name': `${profile.name} — ${profile.role[locale]}`, 'inLanguage': locale, 'isPartOf': { '@id': WEBSITE_ID }, 'mainEntity': { '@id': PERSON_ID } },
    person,
    ...works,
  ]) as Node[]
}
