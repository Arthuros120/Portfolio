import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { connectionSettings } from './connection.ts'
import * as schema from './schema.ts'

/** Connections one instance keeps at most: one person uses the area. */
const MAX_CONNECTIONS = 5

/**
 * Opens a pool of connections to the database.
 * @param url The PostgreSQL address, credentials included.
 * @returns The typed client; its pool is `$client`.
 */
export function openDatabase(url: string) {
  const pool = new Pool({ ...connectionSettings(url), max: MAX_CONNECTIONS })
  // A database that falls asleep cuts the idle connections. Without a listener, Node would stop the whole site; the pool
  // opens a new connection at the next query. The message only: the error object may hold the address.
  pool.on('error', error => console.error(`[database] idle connection lost: ${error.message}`))
  return drizzle(pool, { schema })
}

/** The typed client of the database. */
export type Database = ReturnType<typeof openDatabase>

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
