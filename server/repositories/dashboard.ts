import { sql } from 'drizzle-orm'
import type { ApplicationStatus } from '../../shared/admin/applicationRows'
import { DASHBOARD_LINES } from '../../shared/admin/dashboard'
import type { AnswerRow, Dashboard, FollowUpRow } from '../../shared/admin/dashboard'
import { applicationContacts, applicationEvents, applications, auditLog, contacts, letters, mails, suppressions } from '../database/schema'
import { useDatabase } from '../utils/database'
import { countsInCap } from './mails'
import { applicationsEndingBefore, contactsEndingBefore } from './retention'

/** What the database knows of the dashboard; which applications wait for a follow-up is a rule of `followUpState`. */
export interface DashboardData extends Pick<Dashboard, 'mailsToday' | 'leaving' | 'isPurgeLate' | 'objections'> {
  counts: Partial<Record<ApplicationStatus, number>>
  sent: (Omit<FollowUpRow, 'since' | 'isClosing'> & { sentAt: string, lastFollowUpAt: string | null })[]
  answers: AnswerRow[]
}

/**
 * Reads the whole dashboard in one query (Spec 21, “Fast by construction”): one trip to a database that may be far.
 * @param now The moment it is asked; the days and the months are those of Paris.
 * @returns The counts, the applications without an answer, the answers by date, and what is about to be deleted.
 */
export async function readDashboard(now: Date): Promise<DashboardData> {
  const { rows } = await useDatabase().execute<Record<keyof DashboardData, unknown>>(sql`
    with moment as (
      select date_trunc('day', ${now.toISOString()}::timestamptz at time zone 'Europe/Paris') at time zone 'Europe/Paris' as today,
        (date_trunc('month', ${now.toISOString()}::timestamptz at time zone 'Europe/Paris') + interval '1 month') at time zone 'Europe/Paris' as month_end
    ),
    leaving_contacts as (
      select id, first_name || ' ' || last_name as name from ${contacts}, moment where ${contactsEndingBefore(sql`month_end`)}
    ),
    leaving_applications as (select id from ${applications}, moment where ${applicationsEndingBefore(sql`month_end`)})
    select
      (select coalesce(json_object_agg(status, total), '{}') from (select status, count(*)::int as total from ${applications} group by status) as by_status) as "counts",
      (select coalesce(json_agg(line), '[]') from (
        select application.id, job_title as "jobTitle", company, sent_via as "sentVia", sent_at as "sentAt", main.name as contact, trail.total as "followUps", trail.last as "lastFollowUpAt"
        from ${applications} as application
        left join lateral (
          select first_name || ' ' || last_name as name from ${applicationContacts} as link join ${contacts} as person on person.id = link.contact_id
          where link.application_id = application.id and link.is_main
        ) as main on true
        left join lateral (
          select count(*)::int as total, max(happens_at) as last from ${applicationEvents} as event where event.application_id = application.id and event.type = 'follow-up'
        ) as trail on true
        where status = 'sent' and sent_at is not null
      ) as line) as "sent",
      (select coalesce(json_agg(line order by line.step ->> 'date'), '[]') from (
        select application.id, job_title as "jobTitle", company, status, next_action as "nextAction", last_step.step
        from ${applications} as application
        left join lateral (
          select json_build_object('type', event.type, 'date', happens_at at time zone 'UTC' || 'Z', 'format', interview_format, 'contact', person.first_name || ' ' || person.last_name) as step,
            event.type = 'interview' and happens_at >= today as is_coming
          from moment, ${applicationEvents} as event left join ${contacts} as person on person.id = event.contact_id
          where event.application_id = application.id and event.type in ('answered', 'offer', 'interview')
          order by is_coming desc, case when event.type = 'interview' and happens_at >= today then happens_at end, happens_at desc
          limit 1
        ) as last_step on true
        where status in ('answered', 'interview', 'offer') or (status <> 'closed' and is_coming)
      ) as line) as "answers",
      (select count(*)::int from ${mails}, moment where ${countsInCap(sql`today`)}) as "mailsToday",
      json_build_object(
        'contacts', (select coalesce(json_agg(line order by name), '[]') from (select * from leaving_contacts order by name limit ${DASHBOARD_LINES}) as line),
        'moreContacts', (select greatest(count(*) - ${DASHBOARD_LINES}, 0)::int from leaving_contacts),
        'applications', (select count(*)::int from leaving_applications),
        'letters', (select count(*)::int from ${letters} where contact_id in (select id from leaving_contacts) or application_id in (select id from leaving_applications))
      ) as "leaving",
      -- Before the first run, the first entry of the log counts: the area was then just switched on.
      (select coalesce(max(created_at) filter (where action = 'data.purged'), min(created_at)) < ${now.toISOString()}::timestamptz - interval '2 days' from ${auditLog}) is true as "isPurgeLate",
      (select count(*)::int from ${suppressions}) as "objections"
  `)
  return rows[0] as unknown as DashboardData
}
