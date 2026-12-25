import { z } from 'zod'
import { CONTACT_BOUNDS } from './contactRows'
import { optionalText, requiredText } from './fields'
import { APPLICATION_STATUSES, LANGUAGES } from './vocabulary'

// What the routes of the contacts accept (Specs 21 and 22). Read by the server alone, like applications.ts.

/** An address as it is kept and compared: in lower case. */
export const emailAddress = z.string().trim().toLowerCase().max(CONTACT_BOUNDS.email).pipe(z.email())

const contactFields = z.strictObject({
  firstName: requiredText(CONTACT_BOUNDS.firstName),
  lastName: requiredText(CONTACT_BOUNDS.lastName),
  email: emailAddress,
  company: requiredText(CONTACT_BOUNDS.company),
  role: optionalText(CONTACT_BOUNDS.role),
  language: z.enum(LANGUAGES),
  // Printed in the first e-mail of a spontaneous application (Spec 22, “Law”): never empty.
  source: requiredText(CONTACT_BOUNDS.source),
  notes: optionalText(CONTACT_BOUNDS.notes),
})

/** A change: any of the fields. */
export const contactPatch = contactFields.partial()

/** A new contact. */
export const contactInput = contactPatch.required({ firstName: true, lastName: true, email: true, company: true, source: true })

/** What the book is asked: a status, words of the name or of the company, and where the previous page ended. */
export const contactFilter = z.strictObject({
  status: z.enum(APPLICATION_STATUSES).optional(),
  search: z.string().trim().max(120).regex(/^[^\0]*$/).optional(),
  // The cursor holds the last name shown, as long as a name can be.
  after: z.string().max(1_500).optional(),
})

/** A person put on an application. */
export const applicationPerson = z.strictObject({ contactId: z.uuid(), isMain: z.boolean().optional() })

export type ContactInput = z.output<typeof contactInput>
export type ContactPatch = z.output<typeof contactPatch>
export type ContactFilter = z.output<typeof contactFilter>
