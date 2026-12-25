import { getTableName, sql } from 'drizzle-orm'
import * as data from './boardData.ts'
import { openDatabase } from './client.ts'
import { isLocalDatabase } from './connection.ts'
import * as schema from './schema.ts'

/**
 * Replaces everything in a development database by the made-up data of the boards.
 * @param url The PostgreSQL address.
 */
export async function seedDatabase(url: string): Promise<void> {
  // Two locks, since it empties every table: neither the production mode nor another machine's database.
  if (process.env.NODE_ENV === 'production') throw new Error('The seed never runs in production')
  if (!isLocalDatabase(url)) throw new Error('The seed only fills a database on this machine')
  const database = openDatabase(url)
  try {
    await database.transaction(async (transaction) => {
      const tables = [
        schema.applications, schema.contacts, schema.letterBlocks, schema.passkeys, schema.authChallenges, schema.setupTokens,
        schema.suppressions, schema.auditLog,
      ]
      // The audit log refuses to be emptied; only the owner of the table can lift that, for the time of the seed.
      await transaction.execute(sql`alter table ${schema.auditLog} disable trigger user`)
      await transaction.execute(sql.raw(`truncate ${tables.map(table => `"${getTableName(table)}"`).join(', ')} restart identity cascade`))
      await transaction.execute(sql`alter table ${schema.auditLog} enable trigger user`)
      await transaction.insert(schema.contacts).values(data.boardContacts)
      await transaction.insert(schema.applications).values(data.boardApplications)
      await transaction.insert(schema.applicationContacts).values(data.boardApplicationContacts)
      await transaction.insert(schema.mails).values(data.boardMails)
      await transaction.insert(schema.letters).values(data.boardLetters)
      await transaction.insert(schema.letterBlocks).values(data.boardLetterBlocks)
      await transaction.insert(schema.applicationEvents).values(data.boardEvents)
      await transaction.insert(schema.passkeys).values(data.boardPasskeys)
      await transaction.insert(schema.sessions).values(data.boardSessions)
      await transaction.insert(schema.suppressions).values(data.boardSuppressions)
      await transaction.insert(schema.auditLog).values(data.boardAuditLog)
    })
  }
  finally {
    await database.$client.end()
  }
}

// Run as a command: `pnpm db:seed`.
if (import.meta.main) {
  const url = process.env.NUXT_DATABASE_URL
  if (!url) throw new Error('NUXT_DATABASE_URL is not set')
  await seedDatabase(url)
  console.log('Database filled with the data of the boards.')
}
