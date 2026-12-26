import type { MenuCounts } from '../../shared/admin/session'
import { applications, contacts, letters } from '../database/schema'
import { useDatabase } from '../utils/database'

/**
 * Counts what the side menu names.
 * @returns The three counts.
 */
export async function countMenu(): Promise<MenuCounts> {
  const database = useDatabase()
  const [applicationCount, contactCount, letterCount] = await Promise.all([database.$count(applications), database.$count(contacts), database.$count(letters)])
  return { applications: applicationCount, contacts: contactCount, letters: letterCount }
}
