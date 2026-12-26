import { z } from 'zod'
import { CV_FILES } from '../cv/files'
import { optionalText, requiredText } from './fields'
import { APPLICATION_BOUNDS } from './applicationRows'
import { APPLICATION_KINDS, APPLICATION_OUTCOMES, APPLICATION_STATUSES, CONTRACTS, INTERVIEW_FORMATS, SENDING_WAYS } from './vocabulary'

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

/** How it left, when he did it himself. */
const sendingFields = z.strictObject({
  sentVia: sentBy.nullable(),
  sentAt: z.coerce.date<string>(),
  cvFile: z.enum(CV_FILES.map(({ id }) => id)).nullable(),
})

/** A change: any of the fields. */
export const applicationPatch = applicationFields.extend(sendingFields.shape).partial()

/** A new application: a job title and a company are enough. */
export const applicationInput = applicationFields.partial().required({ jobTitle: true, company: true })

/** What comes next, given with a change of status or a step. */
const nextActionFields = applicationFields.pick({ nextAction: true, nextActionAt: true })

/** “Marquer…”: a new status, with how it ended when it closes, or how it left the first time it is sent. */
export const statusChange = z.strictObject({
  status: applicationStatus,
  outcome: applicationOutcome.optional(),
  ...sendingFields.partial().shape,
  ...nextActionFields.partial().shape,
}).refine(({ status, outcome }) => (status === 'closed') === (outcome !== undefined))

/** What takes a change of status back: the event it wrote and what the application held, as the change answered them. */
export const statusUndo = z.strictObject({
  eventId: z.uuid(),
  status: applicationStatus,
  outcome: applicationOutcome.nullable(),
  ...nextActionFields.shape,
}).refine(({ status, outcome }) => (status === 'closed') === (outcome !== null))

/** What the list is asked: a status, words of the job or of the company, and where the previous page ended. */
export const applicationFilter = z.strictObject({
  status: applicationStatus.optional(),
  search: z.string().trim().max(120).regex(/^[^\0]*$/).optional(),
  after: z.string().max(200).optional(),
  /** Only those that have no letter yet, to choose where a new one goes (Spec 26). */
  letter: z.literal('none').optional(),
})

/** A step he adds himself: an interview, which may change the status with it, or a follow-up sent from elsewhere. */
export const applicationEvent = z.strictObject({
  type: z.enum(['interview', 'follow-up']),
  happensAt: z.coerce.date<string>().optional(),
  interviewFormat: z.enum(INTERVIEW_FORMATS).optional(),
  contactId: z.uuid().optional(),
  note: optionalText(APPLICATION_BOUNDS.notes).optional(),
  status: z.literal('interview').optional(),
  ...nextActionFields.partial().shape,
})

export type ApplicationInput = z.output<typeof applicationInput>
export type ApplicationPatch = z.output<typeof applicationPatch>
export type StatusChange = z.output<typeof statusChange>
export type StatusUndoInput = z.output<typeof statusUndo>
export type ApplicationFilter = z.output<typeof applicationFilter>
export type ApplicationEventInput = z.output<typeof applicationEvent>
