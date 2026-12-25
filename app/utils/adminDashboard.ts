import type { AnswerRow, Dashboard, FollowUpRow } from '#shared/admin/dashboard'

// The sentences of the dashboard (Spec 28; mockup V2 board AdminTableau).

/**
 * Says since when an application waits, and what for.
 * @param row The application.
 * @param words What translates and counts the days.
 * @returns “Envoyée il y a 13 jours à Camille Martin, sans réponse”, “Relancée il y a 8 jours : dernière relance possible”.
 */
export function waitingText(row: FollowUpRow, words: AdminWords): string {
  const { t, daysAhead } = words
  const count = -daysAhead(row.since)
  if (row.isClosing) return t('admin.dashboard.followUps.closing', { count }, count)
  if (row.followUps) return t('admin.dashboard.followUps.followed', { count }, count)
  const isByMail = row.sentVia === 'site-mail' || row.sentVia === 'own-mail'
  const way = isByMail && row.contact ? t('admin.dashboard.followUps.to', { contact: row.contact }) : row.sentVia ? t(`admin.dashboard.followUps.by.${row.sentVia}`) : ''
  return t('admin.dashboard.followUps.sent', { count, way: way && ` ${way}` }, count)
}

/**
 * Says what was answered, and what to do about it.
 * @param row The application.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns “Réponse reçue le 19/12 · à faire : proposer un créneau”, “Entretien en visio le 06/01 à 10:00, avec Dominique Leroy”.
 */
export function answerText(row: AnswerRow, now: Date, words: AdminWords): string {
  const { t, dayMonth, time } = words
  const { step, nextAction } = row
  const texts = 'admin.dashboard.answers'
  const toDo = nextAction && t(`${texts}.toDo`, { action: nextAction.charAt(0).toLowerCase() + nextAction.slice(1) })
  // Marked by hand without a step of its own: its status says it.
  if (!step) return [t(`admin.applications.status.${row.status}`), toDo].filter(Boolean).join(' · ')
  if (step.type !== 'interview') return [t(`${texts}.${step.type}`, { day: dayMonth(step.date) }), toDo].filter(Boolean).join(' · ')
  const format = step.format ? ` ${t(`admin.applications.step.format.${step.format}`)}` : ''
  const hour = time(step.date)
  const interview = t(`${texts}.interview${hour === '00:00' ? '' : 'At'}`, { format, day: dayMonth(step.date), time: hour })
  const text = step.contact ? `${interview}, ${t('admin.applications.step.with', { contact: step.contact })}` : interview
  // Before it, the next action is the interview itself.
  return Date.parse(step.date) < now.getTime() && toDo ? `${text} · ${toDo}` : text
}

/**
 * Says what the retention deletes before the end of the month, besides the first people, who are named.
 * @param leaving What goes.
 * @param t What translates.
 * @returns “3 autres contacts, 2 candidatures et 1 lettre”, or nothing.
 */
export function leavingText(leaving: Dashboard['leaving'], t: AdminWords['t']): string {
  const parts = (['moreContacts', 'applications', 'letters'] as const).filter(kind => leaving[kind] > 0)
  return new Intl.ListFormat('fr').format(parts.map(kind => t(`admin.dashboard.data.${kind}`, { count: leaving[kind] }, leaving[kind])))
}
