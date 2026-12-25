import type { ApplicationStatus } from '../../shared/admin/applicationRows'
import { DASHBOARD_LINES } from '../../shared/admin/dashboard'
import type { Dashboard } from '../../shared/admin/dashboard'
import { followUpState } from '../../shared/admin/followUps'
import { APPLICATION_STATUSES } from '../../shared/admin/vocabulary'
import { readDashboard } from '../repositories/dashboard'

/**
 * Says what the applications ask for (Spec 28).
 * @param now The moment it is asked.
 * @returns The dashboard, but for the CVs, which are not in the database.
 */
export async function buildDashboard(now: Date): Promise<Omit<Dashboard, 'cvs'>> {
  const { sent, answers, counts, ...others } = await readDashboard(now)
  const followUps = sent.flatMap(({ sentAt, lastFollowUpAt, ...row }) => {
    const state = followUpState({ status: 'sent', sentAt, lastFollowUpAt, followUps: row.followUps }, now)
    return state === 'none' ? [] : [{ ...row, since: lastFollowUpAt ?? sentAt, isClosing: state === 'propose-closing' }]
  }).sort((first, second) => Date.parse(first.since) - Date.parse(second.since))
  return {
    followUps: { total: followUps.length, rows: followUps.slice(0, DASHBOARD_LINES) },
    answers: { total: answers.length, rows: answers.slice(0, DASHBOARD_LINES) },
    counts: Object.fromEntries(APPLICATION_STATUSES.map(status => [status, counts[status] ?? 0])) as Record<ApplicationStatus, number>,
    ...others,
  }
}
