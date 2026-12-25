import { defineConfig } from 'drizzle-kit'

// Writes the migrations from the schema: `pnpm db:generate`. They are applied by server/database/migrate.ts, never by
// drizzle-kit, which is a development tool and is not on the machine that releases the site.
export default defineConfig({
  dialect: 'postgresql',
  schema: './server/database/schema.ts',
  out: './server/database/migrations',
})
