import { randomBytes } from 'node:crypto'
import { Client } from 'pg'
import { openDatabase } from '../../server/database/client.ts'
import type { Database } from '../../server/database/client.ts'

/** The PostgreSQL server of the tests: the one of compose.yaml, or the service of CI. */
export const SERVER_URL = process.env.TEST_DATABASE_URL ?? 'postgres://portfolio:portfolio@localhost:5432/portfolio'

/** An empty database made for one test file. */
export interface TestDatabase {
  /** Its address. */
  url: string
  /** Its typed client. */
  database: Database
  /** Closes the client and deletes the database. */
  remove: () => Promise<void>
}

/**
 * Runs one command on the server of the tests.
 * @param command The SQL command.
 */
export async function onServer(command: string): Promise<void> {
  const client = new Client(SERVER_URL)
  await client.connect()
  try {
    await client.query(command)
  }
  finally {
    await client.end()
  }
}

/**
 * Creates an empty database, so that a test never touches the one Arthur works with.
 * @returns The database, to remove at the end of the test file.
 */
export async function createTestDatabase(): Promise<TestDatabase> {
  const name = `test_${randomBytes(6).toString('hex')}`
  await onServer(`create database ${name}`)
  const address = new URL(SERVER_URL)
  address.pathname = `/${name}`
  const database = openDatabase(address.href)
  return {
    url: address.href,
    database,
    remove: async () => {
      await database.$client.end()
      await onServer(`drop database ${name} with (force)`)
    },
  }
}
