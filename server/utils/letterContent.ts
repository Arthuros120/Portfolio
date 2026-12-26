import type { Language } from '../../shared/admin/contactRows'
import { letterDay, letterWords } from '../../shared/admin/letterDocument'
import type { LetterFact, LetterSender } from '../../shared/admin/letterRows'
import type { Step } from '../../shared/content/path'
import type { Content } from '../../shared/content/schemas'
import { isCurrent, orderedSteps } from '../../shared/content/steps'
import { fill } from '../../shared/cv/words'

// What a letter takes from the content files (Spec 26): who signs it, and the facts of his path he can put in it.

/** The content files a letter reads. */
export type LetterContent = Pick<Content, 'profile' | 'contact' | 'path' | 'projects' | 'availability'>

/**
 * Reads who signs a letter: public addresses only, and never a phone number nor a postal address.
 * @param content The content files.
 * @param language The language of the letter.
 * @returns The lines of the sender.
 */
export const letterSender = (content: Pick<LetterContent, 'profile' | 'contact'>, language: Language): LetterSender => {
  const { profile, contact } = content
  return { name: profile.name, role: profile.role[language], city: profile.location[language], email: contact.email }
}

/**
 * Writes a date of the path inside a sentence.
 * @param date `YYYY-MM` or `YYYY`.
 * @param language The language of the letter.
 * @returns “novembre 2026”, or the year.
 */
function monthName(date: string, language: Language): string {
  const [year, month] = date.split('-')
  if (!month) return date
  return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : 'fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(Number(year), Number(month) - 1))
}

/**
 * Tells a step of the path. Studies keep the name of their programme and give no date: nothing here may read as a degree
 * he does not hold yet (Spec 23).
 * @param step The step.
 * @param language The language of the letter.
 * @returns “Chef de projet chez Enedis, à Nantes, depuis novembre 2026”.
 */
export function stepFact(step: Step, language: Language): string {
  const words = letterWords(language).facts
  const title = step.title[language]
  const company = step.organization?.name
  if (step.kind === 'education') return [title, company].filter(Boolean).join(', ')
  const city = step.place && !company?.includes(step.place.city) ? step.place.city : ''
  const where = [company ? fill(words.at, { title, company }) : title, city && fill(words.in, { city })].filter(Boolean).join(', ')
  const start = monthName(step.start, language)
  if (isCurrent(step)) return `${where}, ${fill(words.since, { date: start })}`
  const end = step.end && step.end !== step.start ? monthName(step.end, language) : ''
  return `${where} ${end ? fill(words.from, { start, end }) : fill(words.on, { date: start })}`
}

/**
 * Lists the facts he can put in a letter, those he puts forward first: his job, his studies, when he is available and
 * his first project, then all the others.
 * @param content The content files.
 * @param language The language of the letter.
 * @param now Today, to say whether he is available already.
 * @returns The facts, each with its file.
 */
export function letterFacts(content: LetterContent, language: Language, now: Date): LetterFact[] {
  const words = letterWords(language).facts
  const steps = orderedSteps(content.path.path).reverse()
  const job = steps.find(step => step.kind === 'job' && isCurrent(step))
  const studies = steps.find(step => step.kind === 'education' && step.highlight)
  const first = [job, studies].filter(step => step !== undefined)
  const others = steps.filter(step => !first.includes(step)).sort((one, other) => Number(other.highlight ?? false) - Number(one.highlight ?? false))
  const { until } = content.availability
  // The date may be a marker still to replace (Spec 14): then it says nothing.
  const available = /^\d/.test(until) ? (new Date(until) <= now ? words.availableNow : fill(words.available, { date: letterDay(new Date(until), language) })) : ''
  const [project, ...projects] = content.projects.projects.map(({ title, summary }) => {
    const text = summary[language]
    return { text: fill(words.project, { title: title[language], summary: text.charAt(0).toLowerCase() + text.slice(1) }), file: 'projects.yaml' as const }
  })
  /**
   * Makes a fact of a step.
   * @param step The step.
   * @returns The fact.
   */
  const ofStep = (step: Step) => ({ text: stepFact(step, language), file: 'path.yaml' as const })
  return [
    ...first.map(ofStep),
    ...(available ? [{ text: available, file: 'availability.yaml' as const }] : []),
    ...(project ? [project] : []),
    ...others.map(ofStep),
    ...projects,
  ]
}
