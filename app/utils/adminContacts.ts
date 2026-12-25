import type { ContactRow, ContactSheet } from '#shared/admin/contactRows'
import { followUpState } from '#shared/admin/followUps'
import { composerPath, isFollowedUpHere, letterLink, sentMailLink } from './adminApplicationSheet'
import type { TrailLine } from './adminApplicationSheet'

// The sentences of the contacts (Spec 22; mockup V2 boards AdminContacts and AdminContact).

/** What the name of a contact must look like in the quick add: two words at least. */
export const FULL_NAME = '\\s*\\S+\\s+\\S.*'

/**
 * Parts a name typed in one field. “Modifier” corrects the first names of two words.
 * @param name “Camille Martin”.
 * @returns The first word, and the rest.
 */
export function splitName(name: string): { firstName: string, lastName: string } {
  const [firstName = '', ...others] = name.trim().split(/\s+/)
  return { firstName, lastName: others.join(' ') }
}

/**
 * Says the last e-mail sent to a person.
 * @param row The contact.
 * @param words What translates and writes the dates.
 * @returns “Premier contact · 08/12”, or “Aucun”.
 */
export function lastMailText(row: Pick<ContactRow, 'lastMail' | 'lastMailAt'>, words: AdminWords): string {
  const { t, dayMonth } = words
  return row.lastMail && row.lastMailAt ? `${t(`admin.contacts.mail.${row.lastMail}`)} · ${dayMonth(row.lastMailAt)}` : t('admin.contacts.noMail')
}

/**
 * Says why the address of a contact was refused. For somebody who objected, nothing more is said (Spec 21).
 * @param error What the request threw.
 * @param t What translates.
 * @returns The sentence, or undefined for another failure.
 */
export function contactFailure(error: unknown, t: (key: string) => string): string | undefined {
  const { status } = error as { status?: number }
  if (status === 409) return t('admin.contacts.taken')
  return status === 422 ? t('admin.contacts.refused') : undefined
}

/** A line of the history; what is proposed leads to its application. */
export interface HistoryLine extends TrailLine { to?: string }

/**
 * Writes the history of a contact, the newest first, with what an application waits for at its top.
 * @param sheet The contact.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns Its lines.
 */
export function historyLines(sheet: ContactSheet, now: Date, words: AdminWords): HistoryLine[] {
  const { t, full } = words
  const steps = [
    ...sheet.mails.map(({ id, template, subject, sentAt }) =>
      ({ date: sentAt, key: id, title: t(`admin.contacts.sent.${template}`), text: `${full(sentAt)} · « ${subject} »`, link: sentMailLink(id, t) })),
    ...sheet.letters.map(({ id, state, style, jobTitle, updatedAt }) =>
      ({ date: updatedAt, key: id, title: t(`admin.contacts.letter.${state}`), text: `${full(updatedAt)} · ${jobTitle}, ${t(`admin.applications.sheet.letterStyle.${style}`)}`, link: letterLink(id, t) })),
    { date: sheet.createdAt, key: 'created', title: t('admin.contacts.sheet.created'), text: full(sheet.createdAt) },
  ].sort((first, second) => Date.parse(second.date) - Date.parse(first.date))
  const proposals = sheet.applications.flatMap((application): HistoryLine[] => {
    const state = followUpState(application, now)
    if (state === 'none') return []
    const isDue = state === 'due'
    const text = isDue ? `due${application.followUps ? 'Last' : ''}Text` : 'closingText'
    return [{
      key: application.id, title: t(`admin.applications.step.${isDue ? 'due' : 'closing'}`), text: t(`admin.applications.step.${text}`),
      proposal: isDue ? 'follow-up' : 'closing', to: `/admin/candidatures/${application.id}`,
      ...(isDue && isFollowedUpHere(application) && { compose: composerPath(application.id, sheet.id) }),
    }]
  })
  return [...proposals, ...steps]
}

/**
 * Names the file of an export.
 * @param sheet The contact.
 * @returns “contact-camille-martin.json”.
 */
export function exportName(sheet: Pick<ContactSheet, 'firstName' | 'lastName'>): string {
  const name = `${sheet.firstName} ${sheet.lastName}`.normalize('NFD').replace(/[\u0300-\u036F]/g, '').toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '')
  return `contact-${name || 'export'}.json`
}
