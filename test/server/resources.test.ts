import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { passkeys } from '../../server/database/schema'
import { Browser } from './areaRequests'
import { runtimeConfig } from './runtimeConfig'
import { createTestDatabase } from './testDatabase'
import type { TestDatabase } from './testDatabase'

// The two routes of the screen "Ressources" (Spec 30), with a made-up folder instead of the one the build writes.
const { folder, LIST } = vi.hoisted(() => ({ folder: { value: '' }, LIST: { resources: [], archive: { id: 'kit-zip' } } }))
vi.mock('#resources', () => ({
  list: LIST,
  files: new Map([['logo-clair-svg', 'logo-clair.svg'], ['signature-fr-html', 'signature-fr.html'], ['logo-clair-webp', 'logo-clair.webp']]),
  get folder() { return folder.value },
}))

let test: TestDatabase
const browser = new Browser()

beforeAll(async () => {
  const place = mkdtempSync(join(tmpdir(), 'resources-'))
  for (const name of ['logo-clair.svg', 'signature-fr.html', 'logo-clair.webp', 'not-in-the-list.txt']) writeFileSync(join(place, name), name)
  folder.value = `${pathToFileURL(place).href}/`
  vi.stubGlobal('useStorage', () => ({ getItem: async () => null }))
  test = await createTestDatabase()
  await applyMigrations(test.url)
  runtimeConfig.databaseUrl = test.url
  const [passkey] = await test.database.insert(passkeys)
    .values({ credentialId: 'made-up', publicKey: 'made-up', backedUp: true, deviceType: 'multiDevice', label: 'Mac' }).returning()
  const { createSession } = await import('../../server/utils/session')
  await browser.call(event => createSession(event, passkey!.id))
})

afterAll(async () => {
  vi.unstubAllGlobals()
  const { useDatabase } = await import('../../server/utils/database')
  await useDatabase().$client.end()
  await test.remove()
})

it('gives the list to an open session only', async () => {
  const { default: list } = await import('../../server/api/admin/resources/index.get')
  expect((await browser.call(list, { method: 'GET' })).body).toEqual({ ...LIST, cvs: [] })
  expect((await new Browser().call(list, { method: 'GET' })).status).toBe(401)
})

it('sends a file of the list as an attachment, a small picture in place', async () => {
  const { default: download } = await import('../../server/api/admin/resources/[id].get')
  for (const [id, type, disposition] of [
    ['logo-clair-svg', 'image/svg+xml', 'attachment; filename="logo-clair.svg"'],
    ['signature-fr-html', 'text/html; charset=utf-8', 'attachment; filename="signature-fr.html"'],
    ['logo-clair-webp', 'image/webp', 'inline'],
  ] as const) {
    const response = (await browser.call(download, { method: 'GET', params: { id } })).body as unknown as Response
    expect(response.headers.get('content-type')).toBe(type)
    expect(response.headers.get('content-disposition')).toBe(disposition)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await response.text()).toMatch(/^(?:logo-clair|signature-fr)\./)
  }
})

it('knows nothing outside of the list', async () => {
  const { default: download } = await import('../../server/api/admin/resources/[id].get')
  for (const id of ['logo-clair.svg', 'not-in-the-list-txt', 'not-in-the-list.txt', '../../package.json', '..%2F..%2Fpackage.json', '__proto__', 'constructor', 'a'.repeat(200)]) {
    expect((await browser.call(download, { method: 'GET', params: { id } })).status, id).toBe(404)
  }
  expect((await new Browser().call(download, { method: 'GET', params: { id: 'logo-clair-svg' } })).status).toBe(401)
})
