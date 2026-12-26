import { z } from 'zod'
import { CV_FILES } from '../cv/files'
import { NO_NULL } from './fields'
import { applicationInput } from './applications'
import { MAIL_BOUNDS } from './mails'
import { LANGUAGES, MAIL_TEMPLATES } from './vocabulary'

// What the routes of the e-mails accept (Spec 22). None takes an address, a file or HTML: the recipient is a stored
// contact, the CV an id of a fixed list, the message plain text.

/**
 * A text being typed, kept as it is: it may be empty until it is sent.
 * @param length The most characters.
 * @returns The schema.
 */
const typedText = (length: number) => z.string().max(length).regex(NO_NULL)

/** A draft, saved while he types. */
export const mailDraft = z.strictObject({
  contactId: z.uuid(),
  template: z.enum(MAIL_TEMPLATES),
  language: z.enum(LANGUAGES),
  subject: typedText(MAIL_BOUNDS.subject),
  preheader: typedText(MAIL_BOUNDS.preheader),
  message: typedText(MAIL_BOUNDS.message),
  brief: z.boolean(),
  cvFile: z.enum(CV_FILES.map(({ id }) => id)).nullable(),
  metOn: z.iso.date().nullable(),
})

/** What the application waits for once the e-mail has left. */
const next = applicationInput.pick({ nextAction: true, nextActionAt: true }).shape

/** The confirmation of a sending: the mark of the e-mail he read. */
export const mailSending = z.strictObject({ seen: z.string().length(64), ...next })

/** What he found out about a send whose answer was lost. */
export const mailSettling = z.strictObject({ hasLeft: z.boolean(), ...next })

export type MailDraftInput = z.output<typeof mailDraft>
export type MailNext = Pick<z.output<typeof mailSending>, 'nextAction' | 'nextActionAt'>
