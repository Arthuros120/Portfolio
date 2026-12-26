import type { ApplicationSheet, ApplicationStatus, ApplicationStep } from '#shared/admin/applicationRows'
import { followUpState } from '#shared/admin/followUps'
import { CV_FILES } from '#shared/cv/files'
import type { CvFileId } from '#shared/cv/files'

// The sentences of the sheet of an application (Spec 28; mockup V2 board AdminCandidature).

/** A line of the trail, ready to draw. */
export interface TrailLine {
  key: string
  title: string
  text: string
  /** What Arthur wrote about it. */
  note?: string | null
  /** Not a step yet: something proposed, with its button. */
  proposal?: 'follow-up' | 'closing'
  /** What the step left: the e-mail as it was sent, or the letter. */
  link?: { to: string, label: string }
  /** The composer, when the proposed follow-up is written here. */
  compose?: string
}

/**
 * Names one of the eight CVs.
 * @param id The CV.
 * @param t What translates.
 * @returns “Style du site, une page, en français”.
 */
export function cvText(id: CvFileId, t: AdminWords['t']): string {
  const { style, length, locale } = CV_FILES.find(file => file.id === id)!
  return [t(`admin.applications.sheet.cvStyle.${style}`), t(`admin.applications.sheet.cvLength.${length}`), t(`admin.applications.sheet.cvLocale.${locale}`)].join(', ')
}

/**
 * Counts the follow-ups of an application.
 * @param sheet The application.
 * @returns How many, and the date of the last one.
 */
export function followUpsOf(sheet: Pick<ApplicationSheet, 'steps'>) {
  const dates = sheet.steps.filter(({ type }) => type === 'follow-up').map(({ happensAt }) => happensAt)
  return { followUps: dates.length, lastFollowUpAt: dates[0] ?? null }
}

/**
 * Leads to an e-mail as it was sent.
 * @param id The e-mail.
 * @param t What translates.
 * @returns The link.
 */
export const sentMailLink = (id: string, t: AdminWords['t']) => ({ to: `/admin/e-mails/${id}`, label: t('admin.mails.sent.open') })

/**
 * Leads to a letter.
 * @param id The letter.
 * @param t What translates.
 * @returns The link.
 */
export const letterLink = (id: string, t: AdminWords['t']) => ({ to: `/admin/lettres/${id}`, label: t('admin.letters.open') })

/**
 * Says whether a follow-up is written here: only when the application left by e-mail from the area. Otherwise he follows up
 * where he applied, and notes it.
 * @param application The application.
 * @param application.sentVia How it left.
 * @returns Whether the composer is proposed.
 */
export const isFollowedUpHere = ({ sentVia }: Pick<ApplicationSheet, 'sentVia'>) => sentVia === 'site-mail'

/**
 * Leads to the composer of an application.
 * @param id The application.
 * @param contactId The person to write to, when it is not the main one.
 * @returns Its address.
 */
export const composerPath = (id: string, contactId?: string) => `/admin/candidatures/${id}/ecrire${contactId ? `?contact=${contactId}` : ''}`

/** The parts of a line; the empty ones are left out. */
type Parts = (string | false | null | undefined)[]

/**
 * Puts the parts of a line together.
 * @param parts The parts.
 * @param separator What stands between two of them.
 * @returns The line.
 */
const join = (parts: Parts, separator = ', ') => parts.filter(Boolean).join(separator)

/**
 * Says what a step is about, after its date.
 * @param step The step.
 * @param sheet Its application.
 * @param t What translates.
 * @returns For example “e-mail du site à Camille Martin, avec le CV d’une page”, or nothing.
 */
function stepDetails(step: ApplicationStep, sheet: ApplicationSheet, t: AdminWords['t']): Parts[number] {
  const { type, contact, status, interviewFormat } = step
  const texts = 'admin.applications.step'
  /**
   * Says how it left, and to whom.
   * @returns For example “e-mail du site à Camille Martin”.
   */
  function sending() {
    const way = step.isByMail ? 'site-mail' : type === 'sent' && sheet.sentVia
    const text = way && t(`admin.applications.way.${way}`)
    return text && contact ? t(`${texts}.way`, { way: text, contact }) : text
  }
  if (type === 'created') return t(`${texts}.${sheet.kind === 'offer' ? 'createdText' : 'createdSpontaneousText'}`)
  if (type === 'follow-up') return sending()
  if (type === 'sent') {
    const cv = CV_FILES.find(({ id }) => id === sheet.cvFile)
    return join([sending(), cv && t(`${texts}.withCv.${cv.length}`)])
  }
  if (type === 'interview') return join([interviewFormat && t(`${texts}.format.${interviewFormat}`), contact && t(`${texts}.with`, { contact })])
  if (type === 'status-changed') return status && t(`${texts}.statusText`, { status: t(`admin.applications.status.${status}`) })
  // The outcome is that of the application, so only its last closing can tell it.
  const isLastClosing = sheet.steps.find(other => other.type === 'closed') === step
  return isLastClosing && sheet.outcome && t(`admin.applications.outcome.${sheet.outcome}`)
}

/**
 * Finds what a step left to open.
 * @param step The step.
 * @param sheet The application.
 * @param sheet.letter Its letter.
 * @param t What translates.
 * @returns Its link, if it has one.
 */
function linkOf(step: ApplicationSheet['steps'][number], { letter }: ApplicationSheet, t: AdminWords['t']): Pick<TrailLine, 'link'> {
  if (step.mailId) return { link: sentMailLink(step.mailId, t) }
  return step.type === 'letter-exported' && letter ? { link: letterLink(letter.id, t) } : {}
}

/**
 * Writes the trail of an application, the newest first, with what it waits for at its top.
 * @param sheet The application.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns Its lines.
 */
export function trailLines(sheet: ApplicationSheet, now: Date, words: AdminWords): TrailLine[] {
  const { t, full } = words
  const steps = sheet.steps.map((step) => {
    const name = step.type === 'created' && sheet.kind === 'spontaneous' ? 'createdSpontaneous' : step.type
    return { date: step.happensAt, key: step.id, title: t(`admin.applications.step.${name}`), text: join([full(step.happensAt), stepDetails(step, sheet, t)], ' · '), note: step.note, ...linkOf(step, sheet, t) }
  })
  // An exported letter has a step of its own.
  if (sheet.letter?.state === 'draft') {
    const { id, updatedAt } = sheet.letter
    steps.push({ date: updatedAt, key: 'letter', title: t('admin.applications.step.letterDraft'), text: join([full(updatedAt), t('admin.applications.step.letterDraftText')], ' · '), note: null, link: letterLink(id, t) })
  }
  steps.sort((first, second) => Date.parse(second.date) - Date.parse(first.date))
  const { followUps, lastFollowUpAt } = followUpsOf(sheet)
  const state = followUpState({ status: sheet.status, sentAt: sheet.sentAt, followUps, lastFollowUpAt }, now)
  if (state === 'none') return steps
  const proposal: TrailLine = state === 'due'
    ? { key: 'due', title: t('admin.applications.step.due'), text: t(`admin.applications.step.${followUps ? 'dueLastText' : 'dueText'}`), proposal: 'follow-up', ...(isFollowedUpHere(sheet) && sheet.people.length > 0 && { compose: composerPath(sheet.id) }) }
    : { key: 'closing', title: t('admin.applications.step.closing'), text: t('admin.applications.step.closingText'), proposal: 'closing' }
  return [proposal, ...steps]
}

/**
 * Proposes what comes next once a status is marked: a follow-up a week after the sending, an answer to give today when
 * they wrote or made a proposal, so that the application goes up the list; otherwise nothing, since the action of the
 * previous status is over. He can change it before saving.
 * @param status The new status.
 * @param sentOn The day it was sent, as `YYYY-MM-DD`.
 * @param t What translates.
 * @returns The action and its day.
 */
export function proposedAction(status: ApplicationStatus, sentOn: string, t: AdminWords['t']): { action: string, day: string } {
  if (status === 'sent' && sentOn) return { action: t('admin.applications.mark.followUp'), day: addDays(sentOn, 7) }
  if (status === 'answered' || status === 'offer') return { action: t('admin.applications.mark.answer'), day: dayField() }
  return { action: '', day: '' }
}
