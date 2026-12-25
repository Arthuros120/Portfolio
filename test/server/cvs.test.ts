import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { passkeys } from '../../server/database/schema'
import { CV_FILES } from '../../shared/cv/files'
import { cvsAnswer } from '../cvsAnswer'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

let test: TestDatabase
const browser = new Browser()

beforeAll(async () => {
  test = await createTestDatabase()
  await applyMigrations(test.url)
  runtimeConfig.databaseUrl = test.url
  const [passkey] = await test.database.insert(passkeys)
    .values({ credentialId: 'made-up', publicKey: 'made-up', backedUp: true, deviceType: 'multiDevice', label: 'Mac' }).returning()
  const { createSession } = await import('../../server/utils/session')
  await browser.call(event => createSession(event, passkey!.id))
})

afterEach(() => vi.unstubAllGlobals())

afterAll(async () => {
  const { useDatabase } = await import('../../server/utils/database')
  await useDatabase().$client.end()
  await test.remove()
})

/**
 * Stands in for the files packed in the server.
 * @param files Their content, by name.
 */
function pack(files: Record<string, unknown>) {
  /**
   * Reads a file.
   * @param name Its name.
   * @returns Its content, or null.
   */
  const read = async (name: string) => files[name] ?? null
  vi.stubGlobal('useStorage', () => ({ getItem: read, getItemRaw: read }))
}

it('lists the CVs of the running version, or none', async () => {
  const { default: list } = await import('../../server/api/admin/cvs/index.get')
  const answer = cvsAnswer()
  pack({
    'cv-manifest.json': { builtOn: answer.builtOn, files: answer.files.map(({ id, fileName, pages, bytes }) => ({ id, fileName, pages, bytes })) },
    'cv-documents.json': Object.fromEntries(answer.files.map(({ id, document }) => [id, document])),
  })
  expect((await browser.call(list, { method: 'GET' })).body).toEqual(answer)
  pack({})
  expect((await browser.call(list, { method: 'GET' })).body).toEqual({ builtOn: null, files: [] })
})

it('sends one of the eight files, and nothing else', async () => {
  const { default: download } = await import('../../server/api/admin/cvs/[id].get')
  const [file] = CV_FILES
  pack({ [file!.fileName]: new TextEncoder().encode('%PDF-1.4') })
  const { body } = await browser.call(download, { method: 'GET', params: { id: file!.id } })
  const response = body as unknown as Response
  expect(response.headers.get('content-type')).toBe('application/pdf')
  expect(response.headers.get('content-disposition')).toBe(`attachment; filename="${file!.fileName}"`)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  expect(await response.text()).toBe('%PDF-1.4')

  // Packed without this one, then addresses that are no CV.
  expect((await browser.call(download, { method: 'GET', params: { id: 'ats-full-en' } })).status).toBe(404)
  for (const id of [file!.fileName, '../cv-data/cv-manifest.json', 'site-one-page-de']) {
    expect((await browser.call(download, { method: 'GET', params: { id } })).status).toBe(404)
  }
})
