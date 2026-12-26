// The fixed lists of the private area (Specs 21, 22, 26 and 28), read by the database constraints, the `zod` schemas of
// the routes and the screens: one list, so that none of the three can accept a value the others refuse.

/** Languages a contact is written to, in an e-mail or a letter. */
export const LANGUAGES = ['fr', 'en'] as const

/** The six statuses of an application, in the order of the screens (Spec 28). */
export const APPLICATION_STATUSES = ['to-prepare', 'sent', 'answered', 'interview', 'offer', 'closed'] as const

/** How a closed application ended. */
export const APPLICATION_OUTCOMES = ['accepted', 'refused', 'declined', 'no-answer', 'withdrawn'] as const

/** An answer to a published offer, or a company Arthur approaches himself. */
export const APPLICATION_KINDS = ['offer', 'spontaneous'] as const

/** The four contracts of his availability line. */
export const CONTRACTS = ['cdi', 'cdd', 'freelance', 'interim'] as const

/** How an application left; only `site-mail` is done by the site. */
export const SENDING_WAYS = ['site-mail', 'own-mail', 'form', 'linkedin', 'other'] as const

/** What the trail of an application records. */
export const EVENT_TYPES = ['created', 'status-changed', 'sent', 'follow-up', 'answered', 'interview', 'offer', 'letter-exported', 'closed'] as const

/** How an interview is held. */
export const INTERVIEW_FORMATS = ['phone', 'video', 'on-site'] as const

/** The four e-mail templates (Spec 22). */
export const MAIL_TEMPLATES = ['application', 'first-contact', 'follow-up', 'thank-you'] as const

/** State of an e-mail. `sending` is written before the call to the mail server, and stays when its answer is lost. */
export const MAIL_STATES = ['draft', 'sending', 'sent', 'failed'] as const

/** The two styles shared by the CVs and the letters (Specs 23 and 26). */
export const DOCUMENT_STYLES = ['site', 'plain'] as const

/** State of a cover letter. */
export const LETTER_STATES = ['draft', 'exported', 'sent'] as const

/** The parts of a letter that have base paragraphs. */
export const LETTER_PARTS = ['opening', 'path', 'motivation', 'closing'] as const

/** Result of an action of the audit log. */
export const AUDIT_RESULTS = ['ok', 'refused'] as const

/** What the audit log records (Spec 21, “Audit and alerts”). */
export const AUDIT_ACTIONS = [
  'setup.used', 'passkey.added', 'passkey.removed', 'passkey.counter-went-back',
  'password.saved', 'password.removed', 'password.opened', 'password.confirmed', 'password.code-refused',
  'session.opened', 'session.confirmed', 'session.closed', 'session.revoked',
  'mail.sent', 'contact.exported', 'contact.deleted', 'contact.objected', 'application.deleted', 'letter.drafted', 'data.purged',
] as const

/** One action of the audit log. */
export type AuditAction = typeof AUDIT_ACTIONS[number]

/** Result of an action of the audit log. */
export type AuditResult = typeof AUDIT_RESULTS[number]
