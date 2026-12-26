import type { ApplicationSheet, ApplicationStatus } from '#shared/admin/applicationRows'
import { FOLLOW_UP_DAYS, followUpState } from '#shared/admin/followUps'
import { followUpsOf, isFollowedUpHere } from './adminApplicationSheet'
import { addDays, dayField } from './adminFields'

// What an application asks for next, on its sheet (Spec 28, ergonomics of 2026-12-26; mockup V2 board AdminCandidature):
// one sentence, why, and the one button that does it. A status says where it stands; this says what to do about it.

/** What a button of the card starts: the composer, the letter, a noted follow-up, an interview, or a status to mark. */
export type SheetAct = 'compose' | 'letter' | 'note' | 'interview' | `mark:${ApplicationStatus}`

/** A button of the card. */
export interface SheetButton { label: string, icon: string, act: SheetAct }

/** What comes next for an application, ready to draw. */
export interface NextStep {
  /** What to do: “Relancer Camille Martin”. */
  title: string
  /** Why, as whole sentences. */
  why: string
  /** It should have been done already. */
  isLate?: boolean
  /** Nothing is to be done: the card stands back, and its button is not the primary one. */
  isCalm?: boolean
  primary: SheetButton
  /** What else may have happened meanwhile. */
  other?: SheetButton
}

const texts = 'admin.applications.todo'

/**
 * Says what an application still to send asks for: its letter first, then its sending.
 * @param sheet The application.
 * @param t What translates.
 * @returns The letter to write, or the e-mail once the letter exists.
 */
function toPrepare(sheet: ApplicationSheet, t: AdminWords['t']): NextStep {
  const other = { label: t(`${texts}.alreadySent`), icon: 'check', act: 'mark:sent' } as const
  if (sheet.letter) return { title: t(`${texts}.send.title`), why: t(`${texts}.send.why`), primary: { label: t(`${texts}.send.action`), icon: 'mail', act: 'compose' }, other }
  return { title: t(`${texts}.letter.title`), why: t(`${texts}.letter.why`, { company: sheet.company }), primary: { label: t(`${texts}.letter.action`), icon: 'pen-line', act: 'letter' }, other }
}

/**
 * Says what an application sent asks for: to wait, to follow up after seven days, to end it after two follow-ups.
 * @param sheet The application.
 * @param now The moment it is shown.
 * @param words What translates and counts the days.
 * @returns The follow-up, the end, or the day until which he waits.
 */
function sent(sheet: ApplicationSheet, now: Date, words: AdminWords): NextStep {
  const { t } = words
  const { followUps, lastFollowUpAt } = followUpsOf(sheet)
  const since = lastFollowUpAt ?? sheet.sentAt
  const who = sheet.people[0]?.name ?? sheet.company
  const answered = { label: t(`${texts}.answered`), icon: 'check', act: 'mark:answered' } as const
  const state = followUpState({ status: sheet.status, sentAt: sheet.sentAt, followUps, lastFollowUpAt }, now)
  if (state === 'none' || !since) {
    const why = since ? t(`${texts}.waiting.why`, { day: words.dayMonth(addDays(dayField(since), FOLLOW_UP_DAYS)) }) : ''
    return { title: t(`${texts}.waiting.title`), why, isCalm: true, primary: answered }
  }
  const count = -words.daysAhead(since)
  const why = t(`${texts}.followUp.${followUps ? 'whyAgain' : 'why'}`, { count }, count)
  if (state === 'propose-closing') {
    return { title: t('admin.dashboard.task.closing', { who }), why, isLate: true, primary: { label: t('admin.dashboard.followUps.close'), icon: 'check', act: 'mark:closed' }, other: answered }
  }
  // Written here when it left from here and someone can be written to; otherwise he follows up where he applied.
  const isWrittenHere = isFollowedUpHere(sheet) && sheet.people.length > 0
  const primary = isWrittenHere
    ? { label: t('admin.applications.step.prepare'), icon: 'send', act: 'compose' } as const
    : { label: t(`${texts}.followUp.done`), icon: 'check', act: 'note' } as const
  return { title: t(`${texts}.followUp.${followUps ? 'last' : 'title'}`, { who }), why, isLate: true, primary, other: answered }
}

/**
 * Says what an interview asks for: nothing before it, a word after it.
 * @param sheet The application.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns The interview to come, or what follows the last one.
 */
function interview(sheet: ApplicationSheet, now: Date, words: AdminWords): NextStep {
  const { t } = words
  const offer = { label: t(`${texts}.offer.received`), icon: 'check', act: 'mark:offer' } as const
  const interviews = sheet.steps.filter(step => step.type === 'interview')
  // The steps come the newest first: the next interview is the last of those still to come.
  const coming = interviews.findLast(step => Date.parse(step.happensAt) >= now.getTime())
  if (coming) {
    const format = coming.interviewFormat ? ` ${t(`admin.applications.step.format.${coming.interviewFormat}`)}` : ''
    const hour = words.time(coming.happensAt)
    const title = t(`admin.dashboard.answers.interview${hour === '00:00' ? '' : 'At'}`, { format, day: words.dayMonth(coming.happensAt), time: hour })
    return { title, why: coming.contact ? t(`${texts}.interview.with`, { contact: coming.contact }) : '', isCalm: true, primary: offer }
  }
  const last = interviews[0]
  const why = last ? t(`${texts}.interview.past`, { day: words.dayMonth(last.happensAt) }) : ''
  return { title: sheet.nextAction ?? t('admin.dashboard.task.interview'), why, primary: { label: t('admin.write'), icon: 'mail', act: 'compose' }, other: offer }
}

/**
 * Says what an application asks for next.
 * @param sheet The application.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns The one thing to do, why, and its buttons.
 */
export function nextStep(sheet: ApplicationSheet, now: Date, words: AdminWords): NextStep {
  const { t } = words
  const write = { label: t('admin.write'), icon: 'mail', act: 'compose' } as const
  const who = sheet.people[0]?.name ?? sheet.company
  switch (sheet.status) {
    case 'to-prepare': return toPrepare(sheet, t)
    case 'sent': return sent(sheet, now, words)
    case 'interview': return interview(sheet, now, words)
    case 'answered':
      return { title: sheet.nextAction ?? t('admin.applications.mark.answer'), why: t(`${texts}.reply.why`, { who }), primary: write, other: { label: t(`${texts}.reply.interview`), icon: 'plus', act: 'interview' } }
    case 'offer':
      return { title: sheet.nextAction ?? t('admin.dashboard.task.offer'), why: t(`${texts}.offer.why`, { company: sheet.company }), primary: write, other: { label: t('admin.dashboard.followUps.close'), icon: 'check', act: 'mark:closed' } }
    default:
      return { title: t('admin.applications.step.closed'), why: sheet.outcome ? `${t(`admin.applications.outcome.${sheet.outcome}`)}.` : '', isCalm: true, primary: { label: t(`${texts}.reopen`), icon: 'pen-line', act: 'mark:closed' } }
  }
}
