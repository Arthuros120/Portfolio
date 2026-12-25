import type { CvFileId } from '../cv/files'
import type { APPLICATION_KINDS, CONTRACTS, LANGUAGES, MAIL_TEMPLATES } from './vocabulary'

// The e-mails of the private area (Spec 22), read by the server, which renders and sends them, and by the composer.

export type MailTemplate = typeof MAIL_TEMPLATES[number]
export type MailLanguage = typeof LANGUAGES[number]
type ApplicationKind = typeof APPLICATION_KINDS[number]
type Contract = typeof CONTRACTS[number]

/** The longest subject and preview line, in characters. */
export const MAIL_BOUNDS = { subject: 60, preheader: 90 } as const

/** The most e-mails sent in a day, counted by the server (Spec 22). */
export const DAILY_MAIL_CAP = 20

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
