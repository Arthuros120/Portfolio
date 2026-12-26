import type { AnswerRow, Dashboard, FollowUpRow } from '#shared/admin/dashboard'
import { composerPath, isFollowedUpHere } from './adminApplicationSheet'

// The sentences of the dashboard (Spec 28; mockup V2 board AdminTableau).

/** Something an application asks for, or an interview to come, ready to draw. */
export interface DashboardTask {
  /** Its application. */
  id: string
  /** What to do: “Relancer Camille Martin”. */
  title: string
  /** The application: “Chef de projet IT, Entreprise A”. */
  about: string
  /** Why: “Envoyée il y a 13 jours à Camille Martin, sans réponse”. */
  why: string
  /** What its button does, and where it leads. */
  action: { label: string, icon: string, to: string }
}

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

/**
 * Says what an interview is, without the person met.
 * @param step The interview.
 * @param words What translates and writes the dates.
 * @returns “Entretien en visio le 06/01 à 10:00”.
 */
function interviewText(step: NonNullable<AnswerRow['step']>, words: AdminWords): string {
  const { t, dayMonth, time } = words
  const format = step.format ? ` ${t(`admin.applications.step.format.${step.format}`)}` : ''
  const hour = time(step.date)
  return t(`admin.dashboard.answers.interview${hour === '00:00' ? '' : 'At'}`, { format, day: dayMonth(step.date), time: hour })
}

/**
 * Says where the sheet of an application is, and what it is about.
 * @param row The application.
 * @param words What translates.
 * @returns Its id, its sheet and “Chef de projet IT, Entreprise A”.
 */
function taskBase(row: AnswerRow | FollowUpRow, words: AdminWords): { id: string, about: string, to: string } {
  return { id: row.id, about: words.t('admin.dashboard.task.about', { job: row.jobTitle, company: row.company }), to: `/admin/candidatures/${row.id}` }
}

/**
 * Makes the task of an application that was answered.
 * @param row The application.
 * @param words What translates and writes the dates.
 * @returns What to answer, why, and the button that does it.
 */
function answerTask(row: AnswerRow, words: AdminWords): DashboardTask {
  const { t } = words
  const { id, about, to } = taskBase(row, words)
  const { step } = row
  let why = t(`admin.applications.status.${row.status}`)
  if (step) why = step.type === 'interview' ? interviewText(step, words) : t(`admin.dashboard.answers.${step.type}`, { day: words.dayMonth(step.date) })
  const kind = row.status === 'offer' || row.status === 'interview' ? row.status : 'answered'
  // Someone wrote: the answer is written from here.
  const isWrittenHere = step?.contact && row.status !== 'interview'
  const action = isWrittenHere ? { label: t('admin.write'), icon: 'mail', to: composerPath(id) } : { label: t('admin.open'), icon: 'chevron-right', to }
  return { id, title: row.nextAction ?? t(`admin.dashboard.task.${kind}`), about, why, action }
}

/**
 * Makes the task of an application that waits: a follow-up, or its end after two of them.
 * @param row The application.
 * @param words What translates and counts the days.
 * @returns Who to follow up, since when it waits, and the button that does it.
 */
function followUpTask(row: FollowUpRow, words: AdminWords): DashboardTask {
  const { t } = words
  const { id, about, to } = taskBase(row, words)
  const kind = row.isClosing ? 'closing' : 'followUp'
  const isWrittenHere = !row.isClosing && row.contact && isFollowedUpHere(row)
  return {
    id,
    title: t(`admin.dashboard.task.${kind}`, { who: row.contact ?? row.company }),
    about,
    why: waitingText(row, words),
    action: { label: t(`admin.dashboard.followUps.${row.isClosing ? 'close' : 'action'}`), icon: row.isClosing ? 'check' : 'send', to: isWrittenHere ? composerPath(id) : to },
  }
}

/**
 * Sorts what the dashboard received into what to do, the most pressing first, and what comes: an answer to give, then
 * the follow-ups, the oldest first; the interviews to come stand apart, since nothing is to be done about them today.
 * @param dashboard What the applications ask for.
 * @param now The moment it is shown.
 * @param words What translates and writes the dates.
 * @returns The tasks, and the interviews to come.
 */
export function dashboardTasks(dashboard: Pick<Dashboard, 'answers' | 'followUps'>, now: Date, words: AdminWords): { tasks: DashboardTask[], coming: DashboardTask[] } {
  const tasks: DashboardTask[] = []
  const coming: DashboardTask[] = []
  for (const row of dashboard.answers.rows) {
    const { step } = row
    if (step?.type !== 'interview' || Date.parse(step.date) < now.getTime()) {
      tasks.push(answerTask(row, words))
      continue
    }
    const { id, about, to } = taskBase(row, words)
    const why = step.contact ? words.t('admin.applications.step.with', { contact: step.contact }) : ''
    coming.push({ id, title: interviewText(step, words), about, why, action: { label: words.t('admin.open'), icon: 'chevron-right', to } })
  }
  for (const row of dashboard.followUps.rows) tasks.push(followUpTask(row, words))
  return { tasks, coming }
}
