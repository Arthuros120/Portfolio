import { useRuntimeConfig } from 'nuxt/server'
import { openDatabase } from '../database/client'
import type { Database } from '../database/client'

let database: Database | undefined

/**
 * The client shared by the whole server, opened at its first use: the public pages never reach the database.
 * @returns The typed client.
 */
export function useDatabase(): Database {
  if (database) return database
  const { databaseUrl } = useRuntimeConfig()
  if (!databaseUrl) throw new Error('NUXT_DATABASE_URL is not set')
  database = openDatabase(databaseUrl)
  return database
}
