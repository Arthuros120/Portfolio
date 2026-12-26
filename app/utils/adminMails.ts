import { addDays, dayField, momentOf } from './adminFields'
import type { MailRefusal, MailTemplate } from '#shared/admin/mails'

// The sentences of the composer (Spec 22; mockup V2 boards AdminMail and AdminErreur).

/** A check under the draft: passed, to know, or in the way. */
export interface MailCheck { key: string, look: 'done' | 'plain' | 'warning', text: string }

/** What stops an e-mail and has no check of its own when all is well. */
const OTHERS = ['not-ready', 'follow-ups', 'incomplete', 'header', 'cv', 'cv-missing'] as const satisfies MailRefusal[]

/**
 * Lists the checks of a draft: the person, the text left to complete, whatever else is in the way, then the daily cap.
 * @param refusals What the server would refuse it for.
 * @param left How many e-mails can still leave today.
 * @param t What translates.
 * @returns The checks.
 */
export function mailChecks(refusals: MailRefusal[], left: number, t: AdminWords['t']): MailCheck[] {
  const texts = 'admin.mails.check'
  /**
   * Makes a check that warns.
   * @param key The refusal.
   * @param text The name of its sentence.
   * @returns The check.
   */
  const warning = (key: MailRefusal, text: string = key): MailCheck => ({ key, look: 'warning', text: t(`${texts}.${text}`) })
  const person = refusals.includes('objected')
    ? warning('objected')
    : refusals.includes('not-on-application')
      ? warning('not-on-application', 'notOnApplication')
      : refusals.includes('address') ? warning('address', 'addressWrong') : undefined
  return [
    person ?? { key: 'address', look: 'done', text: t(`${texts}.address`) },
    refusals.includes('placeholder') ? warning('placeholder', 'placeholderLeft') : { key: 'placeholder', look: 'done', text: t(`${texts}.placeholder`) },
    ...OTHERS.filter(refusal => refusals.includes(refusal)).map(refusal => warning(refusal)),
    { key: 'cap', look: 'plain', text: t(`${texts}.left`, { count: left }, left) },
  ]
}

/**
 * Says what the application waits for once an e-mail has left: a follow-up a week later, the last one after the first,
 * nothing more after the second. Thanks change nothing.
 * @param template The template of the e-mail.
 * @param followUps How many follow-ups left before it.
 * @param t What translates.
 * @returns The next action and its date, for the server.
 */
export function actionAfter(template: MailTemplate, followUps: number, t: AdminWords['t']): { nextAction?: string | null, nextActionAt?: string | null } {
  if (template === 'thank-you') return {}
  if (template === 'follow-up' && followUps > 0) return { nextAction: null, nextActionAt: null }
  return { nextAction: t(`admin.applications.mark.${template === 'follow-up' ? 'lastFollowUp' : 'followUp'}`), nextActionAt: momentOf(addDays(dayField(), 7)) }
}
