import { z } from 'zod'
import { optionalText, requiredText } from './fields'
import { APPLICATION_BOUNDS } from './applicationRows'
import { APPLICATION_KINDS, APPLICATION_OUTCOMES, APPLICATION_STATUSES, CONTRACTS, EVENT_TYPES, INTERVIEW_FORMATS, SENDING_WAYS } from './vocabulary'

// What the routes of the applications accept (Spec 28). Read by the server alone: the screens take their bounds and their
// types from applicationRows.ts, so that they do not carry `zod`.

export const applicationStatus = z.enum(APPLICATION_STATUSES)
export const applicationOutcome = z.enum(APPLICATION_OUTCOMES)
export const sentBy = z.enum(SENDING_WAYS)

/** The address of an offer: a web link and nothing else, since it is shown as one. The server never requests it. */
const offerUrl = z.preprocess(
  value => (typeof value === 'string' ? value.trim() || null : value),
  z.url({ protocol: /^https?$/ }).max(APPLICATION_BOUNDS.offerUrl).nullable(),
)

/** The fields of an application that Arthur types; its status changes apart, with its event. */
const applicationFields = z.strictObject({
  jobTitle: requiredText(APPLICATION_BOUNDS.jobTitle),
  company: requiredText(APPLICATION_BOUNDS.company),
  place: optionalText(APPLICATION_BOUNDS.place),
  contract: z.enum(CONTRACTS).nullable(),
  kind: z.enum(APPLICATION_KINDS),
  offerReference: optionalText(APPLICATION_BOUNDS.offerReference),
  offerUrl,
  offerSource: optionalText(APPLICATION_BOUNDS.offerSource),
  offerText: optionalText(APPLICATION_BOUNDS.offerText),
  nextAction: optionalText(APPLICATION_BOUNDS.nextAction),
  nextActionAt: z.coerce.date<string>().nullable(),
  notes: optionalText(APPLICATION_BOUNDS.notes),
})

/** A change: any of the fields. */
export const applicationPatch = applicationFields.partial()

/** A new application: a job title and a company are enough. */
export const applicationInput = applicationPatch.required({ jobTitle: true, company: true })

/** What the list is asked: a status, words of the job or of the company, and where the previous page ended. */
export const applicationFilter = z.strictObject({
  status: applicationStatus.optional(),
  search: z.string().trim().max(120).regex(/^[^\0]*$/).optional(),
  after: z.string().max(200).optional(),
})

/** A step added to the trail. */
export const applicationEvent = z.strictObject({
  type: z.enum(EVENT_TYPES),
  happensAt: z.coerce.date<string>().optional(),
  interviewFormat: z.enum(INTERVIEW_FORMATS).nullable().optional(),
  contactId: z.uuid().nullable().optional(),
  note: optionalText(APPLICATION_BOUNDS.notes).optional(),
})

export type ApplicationInput = z.output<typeof applicationInput>
export type ApplicationPatch = z.output<typeof applicationPatch>
export type ApplicationFilter = z.output<typeof applicationFilter>
export type ApplicationEventInput = z.output<typeof applicationEvent>
