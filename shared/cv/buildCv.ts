import { CONTRACTS } from '../admin/vocabulary'
import type { Content } from '../content/schemas'
import { isCurrent, orderedSteps } from '../content/steps'
import type { Step } from '../content/path'
import { SITE_URL } from '../seo'
import type { CvVariant } from './files'
import { cvWords, fill, inLine, type CvWords } from './words'

/** The content files a CV is made from. */
export type CvContent = Pick<Content, 'profile' | 'contact' | 'availability' | 'social' | 'path' | 'projects' | 'skills' | 'interests' | 'cv'>

/** Which CV, and the date of its build. */
export interface CvOptions extends CvVariant {
  /** An ISO date: printed on the one-page file, and compared with the date Arthur is available from. */
  builtOn: string
}

/** A step of the path, or the student jobs grouped on one line. */
export interface CvEntry {
  id: string
  title: string
  /** `organisation, city`. */
  place: string
  /** `MM/YYYY – MM/YYYY`. */
  dates: string
  current: boolean
  /** Kept to one line: its title, its place and its dates only. */
  brief: boolean
  /** Whether this is a degree Arthur holds (`awarded: true`); everything else is studies or work. */
  degree: boolean
  paragraphs: string[]
  bullets: string[]
  keywords: string[]
}

export interface CvProject { id: string, title: string, kind: string, stack: string[], summary: string }

/** How to reach Arthur: public addresses only (Spec 16). */
export interface CvContact { email: string, site: string, linkedin: string | null, github: string | null }

/** Everything a CV prints, in its order: the pages only lay it out. */
export interface CvDocument extends CvOptions {
  name: string
  role: string
  location: string
  /** His photo and its text alternative, in the style of the site only. */
  photo: { image: string, alt: string } | null
  headline: string
  availability: string
  contact: CvContact
  experience: CvEntry[]
  education: CvEntry[]
  /** The keywords of the highest studies, under the education lines of the one-page file, in the style of the site only (rule 4). */
  educationKeywords: string[]
  projects: CvProject[]
  skillsNote: string | null
  skills: { id: string, label: string, tools: string[] }[]
  languages: { name: string, level: string }[]
  interests: string[]
}

/** What the helpers below need besides the step: the CV's options and its words. */
interface Context { options: CvOptions, words: CvWords }

/**
 * Writes a path date as the software of the recruiters reads it.
 * @param date `YYYY-MM`, `YYYY` or `present`.
 * @param words The words of the CV.
 * @returns `MM/YYYY`, `YYYY` or “present”.
 */
function monthOf(date: string, words: CvWords): string {
  if (date === 'present') return words.present
  const [year, month] = date.split('-')
  return month ? `${month}/${year}` : date
}

/**
 * Writes the dates of one or several steps.
 * @param start The first date.
 * @param end The last date; none for a step that has a single date.
 * @param words The words of the CV.
 * @returns `start – end`, or the single date.
 */
function datesOf(start: string, end: string | undefined, words: CvWords): string {
  const last = end !== undefined && end !== start ? ` – ${monthOf(end, words)}` : ''
  return monthOf(start, words) + last
}

/**
 * Names where a step took place. The city is left out when the name already says it (“IUT de Nantes”).
 * @param step A step.
 * @param context The CV's options and words.
 * @returns `organisation, city`.
 */
function placeOf(step: Step, context: Context): string {
  const { options, words } = context
  const organisation = step.organization?.name
    ?? (step.kind === 'business' ? words.selfEmployed : step.short?.[options.locale] ?? '')
  const city = step.place?.city
  return [organisation, city && !organisation.includes(city) ? city : ''].filter(Boolean).join(', ')
}

/**
 * What a step says under its title: all of it on a full CV; on one page, its first details, or its summary while it has
 * none. Studies are told by sentences: their details, or their summary for want of details.
 * @param step A step that is not kept to one line.
 * @param context The CV's options and words.
 * @param bullets How many details a one-page CV keeps.
 * @returns The paragraphs and the bullets.
 */
function bodyOf(step: Step, context: Context, bullets: number): Pick<CvEntry, 'paragraphs' | 'bullets'> {
  const { length, locale } = context.options
  const summary = step.summary ? [step.summary[locale]] : []
  const details = step.details?.[locale] ?? []
  if (step.kind === 'education') return { paragraphs: details.length ? details : summary, bullets: [] }
  if (length === 'full') return { paragraphs: summary, bullets: details }
  return { paragraphs: details.length ? [] : summary, bullets: details.slice(0, bullets) }
}

/**
 * Turns a step into an entry. On one page, studies and the steps that are not highlighted are kept to one line.
 * @param step A step.
 * @param context The CV's options and words.
 * @param bullets How many details a one-page CV keeps.
 * @returns The entry.
 */
function entryOf(step: Step, context: Context, bullets: number): CvEntry {
  const { options, words } = context
  const studies = step.kind === 'education'
  const brief = options.length === 'one-page' && (studies || !step.highlight)
  return {
    id: step.id,
    title: step.title[options.locale],
    place: placeOf(step, context),
    dates: datesOf(step.start, step.end, words),
    current: isCurrent(step),
    brief,
    degree: studies && step.awarded === true,
    ...(brief ? { paragraphs: [], bullets: [] } : bodyOf(step, context, bullets)),
    keywords: brief ? [] : step.keywords?.[options.locale] ?? [],
  }
}

/**
 * Groups the student jobs on one line, with the years they cover (rule 3).
 * @param jobs The student jobs, the latest first.
 * @param context The CV's options and words.
 * @returns The line, or nothing without a student job.
 */
function studentJobsLine(jobs: Step[], context: Context): CvEntry[] {
  const { options, words } = context
  const oldestFirst = [...jobs].reverse()
  const [first] = oldestFirst
  if (!first) return []
  // Every date is `YYYY-MM` or `YYYY`, so the order of the texts is the order of the dates.
  const running = jobs.some(isCurrent)
  const last = running ? 'present' : jobs.map(job => job.end ?? job.start).sort().at(-1)
  return [{
    id: 'student-jobs',
    title: words.studentJobs,
    place: oldestFirst.map(job => job.organization?.name ?? inLine((job.short ?? job.title)[options.locale])).join(', '),
    dates: datesOf(first.start, last, words),
    current: running,
    brief: true,
    degree: false,
    paragraphs: [],
    bullets: [],
    keywords: [],
  }]
}

/**
 * The experience of a CV. Full: every step, the latest first. One page: the highlighted steps, then the other steps in
 * IT, then his own business, then the student jobs on one line (rules 1 to 3).
 * @param steps The steps to print, the latest first, education left out.
 * @param context The CV's options and words.
 * @param bullets How many details a one-page CV keeps.
 * @returns The entries, in their order.
 */
function experienceOf(steps: Step[], context: Context, bullets: number): CvEntry[] {
  /**
   * Turns steps into entries.
   * @param list The steps.
   * @returns Their entries.
   */
  const entries = (list: Step[]) => list.map(step => entryOf(step, context, bullets))
  if (context.options.length === 'full') return entries(steps)
  const others = steps.filter(step => !step.highlight)
  return [
    ...entries(steps.filter(step => step.highlight)),
    ...entries(others.filter(step => step.it && step.kind !== 'business')),
    ...entries(others.filter(step => step.kind === 'business')),
    ...studentJobsLine(others.filter(step => step.kind === 'student-job' && !step.it), context),
  ]
}

/**
 * The projects of a CV: all of them, or on one page the chosen ones, the first three by default (rule 5).
 * @param content The content files.
 * @param options The CV's options.
 * @returns The projects.
 */
function projectsOf(content: CvContent, options: CvOptions): CvProject[] {
  const { length, locale } = options
  const { projects } = content.projects
  const chosen = content.cv.onePage.projects
  const kept = length === 'full'
    ? projects
    : chosen.length ? chosen.flatMap(id => projects.filter(project => project.id === id)) : projects.slice(0, 3)
  const labels = new Map(content.skills.skills.map(skill => [skill.id, skill.label]))
  return kept.map(project => ({
    id: project.id,
    title: project.title[locale],
    kind: project.kind?.[locale] ?? '',
    stack: project.stack.map(id => labels.get(id) ?? id),
    summary: length === 'full' ? project.summary[locale] : '',
  }))
}

/**
 * The tools by family, in the order of `skills.yaml` (rule 6). On one page, only the chosen ones.
 * @param content The content files.
 * @param context The CV's options and words.
 * @returns The families that hold a tool.
 */
function skillsOf(content: CvContent, context: Context): CvDocument['skills'] {
  const { options, words } = context
  const chosen = options.length === 'one-page' ? content.cv.onePage.skills : []
  const families = new Map<string, string[]>()
  for (const { id, category, label } of content.skills.skills) {
    if (chosen.length && !chosen.includes(id)) continue
    families.set(category, [...families.get(category) ?? [], label])
  }
  return [...families].map(([id, tools]) => ({ id, label: (words.groups as Record<string, string>)[id] ?? id, tools }))
}

/**
 * Says when Arthur is available, and for which contracts.
 * @param content The content files.
 * @param context The CV's options and words.
 * @returns The sentence.
 */
function availabilityOf(content: CvContent, context: Context): string {
  const { availability } = content
  const { options, words } = context
  const contracts = CONTRACTS.filter(contract => availability.openTo.includes(contract)).map(contract => words.contracts[contract]).join(', ')
  const { until } = availability
  if (until <= options.builtOn) return fill(words.availableNow, { contracts })
  // A marker is printed as it is: the placeholder guard then stops the build (Spec 14).
  const date = /^\d/.test(until) ? longDate(until, options.locale) : until
  return fill(words.available, { date, contracts })
}

/**
 * Writes a full date.
 * @param date An ISO date.
 * @param locale The language of the CV.
 * @returns The date, its month by its name.
 */
export const longDate = (date: string, locale: CvVariant['locale']) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))

/**
 * Chooses what a CV prints, by the rules of Spec 23 and from the content files alone.
 * @param content The content files.
 * @param options Which of the eight CVs, and the date of the build.
 * @returns The CV's content, ready to lay out.
 */
export function buildCv(content: CvContent, options: CvOptions): CvDocument {
  const { locale } = options
  const { profile, contact, social, cv } = content
  const context = { options, words: cvWords(locale) }
  const chosen = options.length === 'one-page' ? cv.onePage.steps : []
  const steps = orderedSteps(content.path.path).reverse().filter(step => !chosen.length || chosen.includes(step.id))
  const studies = steps.filter(step => step.kind === 'education')
  const stepNames = new Map(content.path.path.map(step => [step.id, step.short?.[locale]]))
  return {
    ...options,
    name: profile.name,
    role: profile.role[locale],
    location: profile.location[locale],
    photo: cv.photo && options.style === 'site' ? { image: cv.photo, alt: fill(context.words.photo, { name: profile.name }) } : null,
    headline: cv.headline[locale],
    availability: availabilityOf(content, context),
    contact: { email: contact.email, site: SITE_URL, linkedin: social.linkedin, github: social.github },
    experience: experienceOf(steps.filter(step => step.kind !== 'education'), context, cv.onePage.bullets),
    education: studies.map(step => entryOf(step, context, cv.onePage.bullets)),
    educationKeywords: options.length === 'one-page' && options.style === 'site' ? studies.find(step => step.highlight)?.keywords?.[locale] ?? [] : [],
    projects: projectsOf(content, options),
    skillsNote: cv.skillsNote?.[locale] ?? null,
    skills: skillsOf(content, context),
    languages: cv.languages.map(({ name, level }) => ({ name: name[locale], level: level[locale] })),
    // An interest that is also a step takes its short name: “Aux platines” says less than “DJ” outside its card.
    interests: content.interests.interests.map((interest, index) => {
      const label = (interest.step && stepNames.get(interest.step)) || interest.title[locale]
      return index ? inLine(label) : label
    }),
  }
}
