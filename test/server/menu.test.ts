import { afterAll, beforeAll, expect, it } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { seedDatabase } from '../../server/database/seed'
import { countMenu } from '../../server/repositories/menu'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

let test: TestDatabase

beforeAll(async () => {
  test = await createTestDatabase()
  await applyMigrations(test.url)
  runtimeConfig.databaseUrl = test.url
})

afterAll(async () => {
  const { useDatabase } = await import('../../server/utils/database')
  await useDatabase().$client.end()
  await test.remove()
})

it('counts what the side menu names, as on the boards', async () => {
  expect(await countMenu()).toEqual({ applications: 0, contacts: 0, letters: 0 })
  await seedDatabase(test.url)
  expect(await countMenu()).toEqual({ applications: 14, contacts: 17, letters: 3 })
})
