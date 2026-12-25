import { createError, useRuntimeConfig } from 'nuxt/server'
import siteContent from '#mail-content'
import type { MailNext } from '../../shared/admin/mailInputs'
import { footerFor, objectionPath } from '../../shared/admin/mails'
import type { MailRefusal } from '../../shared/admin/mails'
import type { CvFileId } from '../../shared/cv/files'
import { SITE_URL } from '../../shared/seo'
import { readMailContext, recordDoubt, recordFailure, recordSending, reserveSending } from '../repositories/mails'
import type { MailContext } from '../repositories/mails'
import { mailRefusals, markOf, PREVIEW_TOKEN, renderStoredMail } from './mailChecks'
import { hashedObjectionToken, objectionTokenOf } from './objectionToken'
import { countCvs, readCv } from './printedCvs'
import type { RenderedMail } from './renderMail'
import { MailNotSent, sendMail } from './sendMail'
import type { Mailbox, OutgoingMail } from './sendMail'
import { hashedEmail } from './suppressions'

/**
 * Makes the error of a refusal, whose reason the screen turns into a sentence.
 * @param reason The refusal.
 * @returns The error to throw.
 */
export const refused = (reason: MailRefusal) => createError({ status: 409, message: 'Refused', data: { reason } })

/**
 * Puts together what the transport needs. The recipient, the foot and the CV come from the database and fixed lists,
 * never from the request.
 * @param context The e-mail, its application and its person.
 * @param rendered The e-mail.
 * @param to Who receives it.
 * @param objectionToken The token of the objection link.
 * @returns The message.
 */
async function messageOf(context: MailContext, rendered: RenderedMail, to: Mailbox, objectionToken: string): Promise<OutgoingMail> {
  const { mail, application } = context
  const { email: replyTo } = siteContent.contact
  const cv = mail.cvFile ? await readCv(mail.cvFile as CvFileId) : null
  const headers: Record<string, string> = footerFor(application.kind, application.contract).objection
    ? {
        // One click in the mail app objects (RFC 8058): only where the foot carries the same link.
        'List-Unsubscribe': `<${SITE_URL}${objectionPath(mail.language, objectionToken)}>, <mailto:${replyTo}?subject=${mail.language === 'en' ? 'Unsubscribe' : 'Opposition'}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      }
    : {}
  return {
    from: { name: siteContent.profile.name, address: useRuntimeConfig().mail.from },
    to, replyTo, headers,
    subject: rendered.subject, html: rendered.html, text: rendered.text,
    attachments: cv ? [{ fileName: cv.fileName, type: 'application/pdf', bytes: cv.bytes }] : [],
  }
}

/** How a sending ended: `sending` when the answer of the mail server was lost. */
export interface SendingResult { state: 'sent' | 'sending' | 'failed', email: string }

/**
 * Sends an e-mail that he has just confirmed (Spec 22). Everything is checked again inside the transaction that takes it
 * out of the drafts, and it is `sending` before the mail server is called: a second click, or a lost answer, never sends
 * it twice. The caller has checked that the sign-in is fresh.
 * @param mailId The e-mail.
 * @param seen The mark of what he read.
 * @param next What the application waits for afterwards.
 * @param send The transport.
 * @returns How it ended; it throws a refusal, or 404 when there is no such e-mail.
 */
export async function sendApplicationMail(mailId: string, seen: string, next: MailNext, send = sendMail): Promise<SendingResult> {
  const reserved = await reserveSending(mailId, hashedEmail, async (context) => {
    const { mail, application, contact } = context
    if (mail.state === 'sent' || mail.state === 'sending') throw refused('already')
    const shown = await renderStoredMail(context, PREVIEW_TOKEN)
    const [refusal] = await mailRefusals(context, shown)
    if (refusal) throw refused(refusal)
    if (markOf(context, shown) !== seen) throw refused('changed')
    const token = objectionTokenOf(contact.id)
    const rendered = await renderStoredMail(context, token)
    const message = await messageOf(context, rendered, { name: `${contact.firstName} ${contact.lastName}`, address: contact.email }, token)
    const hasLink = footerFor(application.kind, application.contract).objection
    // Kept with the link of the preview: a stolen database must give no working link (Spec 22, “Objection page”).
    return { message, stored: { html: shown.html, text: shown.text }, objectionTokenHash: hasLink ? hashedObjectionToken(token) : null }
  })
  if (!reserved) throw createError({ status: 404, message: 'Not found' })
  const { attemptedAt } = reserved
  const email = reserved.message.to.address
  let providerMessageId: string
  try {
    providerMessageId = (await send(reserved.message)).id
  }
  catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown error'
    if (error instanceof MailNotSent) {
      await recordFailure(mailId, attemptedAt, reason)
      return { state: 'failed', email }
    }
    await recordDoubt(mailId, attemptedAt, reason)
    return { state: 'sending', email }
  }
  try {
    const isRecorded = await recordSending(mailId, attemptedAt, { providerMessageId, cvBuiltOn: (await countCvs()).builtOn }, next)
    // The person was deleted, or he answered for it himself, while it was leaving: the screen reads again what is left.
    if (!isRecorded) return { state: 'sending', email }
  }
  catch {
    // It left, but the database did not take the news: he says so himself on the screen.
    return { state: 'sending', email }
  }
  return { state: 'sent', email }
}

/**
 * Sends an e-mail to his own address, the one of `contact.yaml`, as it would leave. It changes nothing in the application
 * and does not count in the daily cap, which protects other people.
 * @param mailId The e-mail.
 * @param send The transport.
 * @returns The address; it throws a refusal, or 404 when there is no such e-mail.
 */
export async function sendTestMail(mailId: string, send = sendMail): Promise<string> {
  const context = await readMailContext(mailId, hashedEmail)
  if (!context) throw createError({ status: 404, message: 'Not found' })
  const rendered = await renderStoredMail(context, PREVIEW_TOKEN)
  const blocking = (await mailRefusals(context, rendered)).find(refusal => refusal === 'not-ready' || refusal === 'header' || refusal === 'cv-missing')
  if (blocking) throw refused(blocking)
  const { email } = siteContent.contact
  try {
    await send(await messageOf(context, rendered, { name: siteContent.profile.name, address: email }, PREVIEW_TOKEN))
  }
  catch {
    throw createError({ status: 502, message: 'Not sent' })
  }
  return email
}
