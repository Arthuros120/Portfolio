import { createHash } from 'node:crypto'
import { z } from 'zod'
import { MOST_FOLLOW_UPS } from '../../shared/admin/followUps'
import { DAILY_MAIL_CAP, MAIL_BOUNDS } from '../../shared/admin/mails'
import type { MailData, MailRefusal } from '../../shared/admin/mails'
import { CV_FILES } from '../../shared/cv/files'
import type { CvFileId } from '../../shared/cv/files'
import type { MailContext } from '../repositories/mails'
import { readCv } from './printedCvs'
import { renderMail } from './renderMail'
import type { RenderedMail } from './renderMail'
import { isMailReady } from './sendMail'

/**
 * The token of the objection link in a preview or a test. It belongs to nobody: he can follow that link without deleting
 * the contact.
 */
export const PREVIEW_TOKEN = 'apercu'

/** A text left to complete, `[poste]` for example; also those of the content files (Spec 14). */
const PLACEHOLDER = /\[[^\]]*\]/

/** What would start another line, so another header, in a mail. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001F\u007F\u2028\u2029]/

/**
 * Renders a stored e-mail.
 * @param context The e-mail, its application and its person.
 * @param objectionToken The token of the objection link.
 * @returns The e-mail as it would leave.
 */
export function renderStoredMail(context: MailContext, objectionToken: string): Promise<RenderedMail> {
  const { mail, application, contact } = context
  const { kind, contract, jobTitle, offerReference } = application
  const data: MailData = {
    language: mail.language,
    subject: mail.subject.trim(),
    preheader: mail.preheader.replace(/\s+/g, ' ').trim(),
    paragraphs: mail.message.trim().split(/\n\s*\n/).filter(Boolean),
    firstName: contact.firstName,
    source: contact.source,
    application: { kind, contract, jobTitle, offerReference },
    brief: mail.brief,
    cvFile: mail.cvFile as CvFileId | null,
    metOn: mail.metOn,
    objectionToken,
  }
  return renderMail(mail.template, data)
}

/**
 * Marks an e-mail, so that what leaves is what he read: another recipient, subject, text or CV gives another mark.
 * @param context The e-mail, its application and its person.
 * @param rendered The e-mail rendered with `PREVIEW_TOKEN`.
 * @returns The mark.
 */
export function markOf(context: MailContext, rendered: RenderedMail): string {
  const { email, firstName, lastName } = context.contact
  return createHash('sha256').update(JSON.stringify([email, firstName, lastName, rendered.subject, rendered.html, rendered.text, context.mail.cvFile])).digest('hex')
}

/**
 * Checks the CV: one of the eight files, of the language of the e-mail, there in the running version.
 * @param context The e-mail, its application and its person.
 * @returns What is wrong with it, or nothing.
 */
async function cvRefusal(context: MailContext): Promise<MailRefusal | undefined> {
  const { mail } = context
  if (!mail.cvFile) return mail.template === 'application' ? 'cv' : undefined
  const file = CV_FILES.find(({ id }) => id === mail.cvFile)
  if (file?.locale !== mail.language) return 'cv'
  return await readCv(file.id) ? undefined : 'cv-missing'
}

/**
 * Says what stops an e-mail (Spec 22, “Sending”), the most serious first. The composer shows it, and the sending checks
 * it again on what the database holds then.
 * @param context The e-mail, its application and its person.
 * @param rendered The e-mail as it would leave.
 * @returns The refusals; none when it may leave.
 */
export async function mailRefusals(context: MailContext, rendered: RenderedMail): Promise<MailRefusal[]> {
  const { mail, contact } = context
  const { subject, preheader } = rendered
  const stops: Partial<Record<MailRefusal, boolean>> = {
    'not-ready': !isMailReady(),
    'not-on-application': !context.isOnApplication,
    'objected': context.hasObjected,
    'address': !z.email().safeParse(contact.email).success,
    'cap': context.sentToday >= DAILY_MAIL_CAP,
    'follow-ups': mail.template === 'follow-up' && context.followUps >= MOST_FOLLOW_UPS,
    'incomplete': !subject || !mail.message.trim() || subject.length > MAIL_BOUNDS.subject || preheader.length > MAIL_BOUNDS.preheader,
    'header': [subject, contact.firstName, contact.lastName].some(text => CONTROL.test(text)),
    'placeholder': [subject, preheader, rendered.text].some(text => PLACEHOLDER.test(text)),
  }
  const found = (Object.keys(stops) as MailRefusal[]).filter(refusal => stops[refusal])
  const cv = await cvRefusal(context)
  return cv ? [...found, cv] : found
}

/**
 * Shortens an address for the audit log, which must not say who was written to (Spec 21).
 * @param email The address.
 * @returns “c…@entreprise-a.example”.
 */
export const shortAddress = (email: string): string => `${email.slice(0, 1)}…${email.slice(email.indexOf('@'))}`
