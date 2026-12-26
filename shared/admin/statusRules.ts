import type { ApplicationRow, ApplicationStatus, EventType } from './applicationRows'

/** What the rule reads of an event. */
export interface RuledEvent {
  type: EventType
  /** An e-mail sent from the area made it. */
  isByMail?: boolean
}

/**
 * Says the status of an application after an event. One event alone changes it by itself, the first e-mail sent from the
 * area; every other change is a click of Arthur (Spec 28, “Statuses”).
 * @param application The application before the event.
 * @param event The event.
 * @returns The status, often the same.
 */
export function nextStatus(application: Pick<ApplicationRow, 'status'>, event: RuledEvent): ApplicationStatus {
  return application.status === 'to-prepare' && event.type === 'sent' && event.isByMail ? 'sent' : application.status
}
