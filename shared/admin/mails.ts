import type { CvFileId } from '../cv/files'
import type { ApplicationStatus } from './applicationRows'
import type { MailLetter } from './letterMail'
import type { APPLICATION_KINDS, CONTRACTS, LANGUAGES, MAIL_STATES, MAIL_TEMPLATES } from './vocabulary'

// The e-mails of the private area (Spec 22), read by the server, which renders and sends them, and by the composer.

export type MailTemplate = typeof MAIL_TEMPLATES[number]
export type MailLanguage = typeof LANGUAGES[number]
type ApplicationKind = typeof APPLICATION_KINDS[number]
type Contract = typeof CONTRACTS[number]

/** The longest subject, preview line and message, in characters. */
export const MAIL_BOUNDS = { subject: 60, preheader: 90, message: 5_000 } as const

/** How long a send may still be on its way, in milliseconds: before, nobody can say that its answer is lost. */
export const SENDING_LENGTH = 120_000

/** The most e-mails sent in a day, counted by the server (Spec 22). */
export const DAILY_MAIL_CAP = 20

/** Why the server refuses to send an e-mail (Spec 22, “Sending”): each has its own sentence on the screen. */
export const MAIL_REFUSALS = [
  'not-ready', 'not-on-application', 'objected', 'address', 'cap', 'follow-ups', 'incomplete', 'header', 'placeholder', 'cv', 'cv-missing', 'changed', 'already',
] as const
export type MailRefusal = typeof MAIL_REFUSALS[number]

/** What Arthur chooses and types. */
export interface MailDraft {
  template: MailTemplate
  language: MailLanguage
  subject: string
  preheader: string
  /** The message, its paragraphs separated by an empty line. */
  message: string
  brief: boolean
  cvFile: CvFileId | null
  metOn: string | null
}

/** An e-mail that has not left, or whose departure is not known. */
export interface UnsentMail extends MailDraft { id: string, contactId: string, state: Exclude<typeof MAIL_STATES[number], 'sent'>, attemptedAt: string | null }

/** Everything the composer opens with. */
export interface Composer {
  application: { id: string, jobTitle: string, company: string, status: ApplicationStatus, followUps: number }
  /** The main one first. */
  people: { id: string, name: string, email: string, language: MailLanguage }[]
  /** One at most per person. */
  mails: UnsentMail[]
  template: MailTemplate
  /** The subjects proposed for a new e-mail, by language and template; none for the others. */
  subjects: Record<MailLanguage, Partial<Record<MailTemplate, string>>>
  /** The letter of the application, whose text can be copied; null without one. */
  letter: MailLetter | null
  /** The address it leaves from, empty while no mailbox is set. */
  from: string
  /** The address the answers go to, and the tests. */
  replyTo: string
}

/** What the server makes of a draft once it is saved. */
export interface MailPreview {
  id: string
  html: string
  text: string
  /** The mark of what is shown: only this very e-mail can be sent. */
  seen: string
  /** What would stop it, the first being the one to say. */
  refusals: MailRefusal[]
  sentToday: number
  facts: { value: string, file: string }[]
}

/** An e-mail as it was sent. */
export interface SentMail { applicationId: string, subject: string, name: string, email: string, sentAt: string, html: string, text: string, jobTitle: string, company: string }

/**
 * Proposes a template from where the application stands (Spec 22, “Templates”).
 * @param application The application.
 * @param application.kind An answer to an offer, or a spontaneous application.
 * @param application.status Its status.
 * @param application.sentAt When it left; null before.
 * @returns The template.
 */
export function proposedTemplate({ kind, status, sentAt }: { kind: ApplicationKind, status: ApplicationStatus, sentAt: Date | string | null }): MailTemplate {
  if (status === 'answered' || status === 'interview' || status === 'offer') return 'thank-you'
  if (sentAt) return 'follow-up'
  return kind === 'offer' ? 'application' : 'first-contact'
}

/** What an e-mail is made from: what Arthur typed, and what the application and its contact hold. */
export interface MailData {
  language: MailLanguage
  subject: string
  /** The preview line, shown beside the subject in the list of messages. */
  preheader: string
  /** The message, as plain text: line breaks are kept, nothing in it becomes markup. */
  paragraphs: string[]
  /** The first name of the contact. */
  firstName: string
  /** Where Arthur found the address, from the contact sheet. */
  source: string
  application: { kind: ApplicationKind, contract: Contract | null, jobTitle: string, offerReference: string | null }
  /** Whether the “En bref” block is shown; the templates that have none ignore it. */
  brief: boolean
  /** The CV attached. */
  cvFile: CvFileId | null
  /** The day of the call or the interview Arthur gives thanks for (`YYYY-MM-DD`). */
  metOn?: string | null
  /** The token of the objection link; required where the footer carries that link. */
  objectionToken?: string | null
}

/** What the foot of an e-mail must say, besides who writes and the legal notice. */
export interface MailFooterParts {
  /** Why the person receives it, and the link to object. */
  objection: boolean
  /** His status and SIRET. */
  business: boolean
}

/**
 * Chooses the foot of an e-mail from its application (Spec 22, “Law”), so that no form can. A freelance mission comes
 * first: he then writes as a business, whether an offer was published or not.
 * @param kind An answer to an offer, or a spontaneous application.
 * @param contract The contract, when it is known.
 * @returns What the foot says.
 */
export function footerFor(kind: ApplicationKind, contract: Contract | null): MailFooterParts {
  const business = contract === 'freelance'
  // Only a known answer to an offer goes without the link: any other kind must carry it.
  return { objection: business || kind !== 'offer', business }
}

/**
 * The page where a person asks not to be written to again.
 * @param language The language of the e-mail.
 * @param token The token of the contact (server/utils/objectionToken.ts).
 * @returns Its path on the site.
 */
export const objectionPath = (language: MailLanguage, token: string) => `${language === 'en' ? '/en' : ''}/opposition/${encodeURIComponent(token)}`
