import { fileURLToPath } from 'node:url'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Client } from 'pg'
import { connectionSettings } from './connection.ts'

/**
 * Applies the migrations that the database does not have yet, all in one transaction: one that fails leaves nothing behind.
 * @param url The PostgreSQL address, credentials included.
 */
export async function applyMigrations(url: string): Promise<void> {
  const client = new Client(connectionSettings(url))
  await client.connect()
  try {
    await migrate(drizzle(client), {
      migrationsFolder: fileURLToPath(new URL('./migrations', import.meta.url)),
      // In the schema of the tables, not one of its own: nothing says that Scaleway lets a client create a schema.
      migrationsSchema: 'public',
      migrationsTable: 'migrations',
    })
  }
  finally {
    await client.end()
  }
}

// Run as a command (`pnpm db:migrate`), before the new image starts and never by the site itself (Spec 21).
if (import.meta.main) {
  const url = process.env.MIGRATION_DATABASE_URL
  if (!url) throw new Error('MIGRATION_DATABASE_URL is not set')
  await applyMigrations(url)
  console.log('Migrations applied.')
}
