import siteContent from '#mail-content'
import type { MailData, MailTemplate } from '../../shared/admin/mails'
import { OUTLOOK_HEAD } from '../emails/styles'
import type { MailContent } from './mailDocument'
import { buildMail, mailText } from './mailDocument'

/** An e-mail ready to be shown or sent. */
export interface RenderedMail { subject: string, preheader: string, html: string, text: string }

/**
 * Renders an e-mail: the HTML and its text version, from one source (Spec 22). The texts Arthur typed are escaped by Vue.
 * @param template The template.
 * @param data What Arthur typed, and what the application and its contact hold.
 * @param content The content files; those of the build unless a test needs others.
 * @returns The subject, the preview line, the HTML and the text.
 */
export async function renderMail(template: MailTemplate, data: MailData, content: MailContent = siteContent): Promise<RenderedMail> {
  const mail = buildMail(template, data, content)
  const { html } = await renderEmailComponent('OutreachMessage', { mail })
  return { subject: mail.subject, preheader: mail.preheader, html: html.replace('</head>', `${OUTLOOK_HEAD}</head>`), text: mailText(mail) }
}
