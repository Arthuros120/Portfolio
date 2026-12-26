import { sql } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import { RETENTION_YEARS } from '../../shared/admin/retention'
import { applications, contacts } from '../database/schema'
import { useDatabase } from '../utils/database'

/**
 * Compares the end of the retention of a row with a moment, as `retentionEnd` counts it: in UTC, whatever the time zone
 * of the connection.
 * @param since The date the retention starts from.
 * @param moment The moment, a date of the database.
 * @returns The condition that the row is no longer kept at that moment.
 */
const endsBefore = (since: SQL, moment: SQL): SQL => sql`(${since} at time zone 'UTC') + make_interval(years => ${RETENTION_YEARS}) < (${moment} at time zone 'UTC')`

/**
 * Reads the clock of the database.
 * @returns The moment there.
 */
export async function databaseTime(): Promise<Date> {
  const { rows } = await useDatabase().execute<{ time: string }>(sql`select to_json(now()) #>> '{}' as time`)
  return new Date(rows[0]!.time)
}

/**
 * Finds the contacts whose retention ends before a moment (Spec 21).
 * @param moment The moment, a date of the database.
 * @returns The condition.
 */
export const contactsEndingBefore = (moment: SQL): SQL => endsBefore(sql`coalesce(${contacts.lastContactAt}, ${contacts.createdAt})`, moment)

/**
 * Finds the applications whose retention ends before a moment (Spec 28).
 * @param moment The moment, a date of the database.
 * @returns The condition.
 */
export const applicationsEndingBefore = (moment: SQL): SQL => endsBefore(sql`${applications.updatedAt}`, moment)
