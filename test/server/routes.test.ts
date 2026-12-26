import { globSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { applyMigrations } from '../../server/database/migrate'
import { areaPath, isOpenRoute } from '../../server/utils/areaPath'
import { adminRoutes } from './adminRoutes'
import { Browser } from './areaRequests'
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

describe('routes of the private area', () => {
  const routes = adminRoutes()

  it('are all in the list Nuxt generated', () => {
    const files = globSync('server/{api,routes}/**/admin/**/*.ts').map(file => file.replace(/\.ts$/, '')).sort()
    expect(routes.map(({ file }) => file).sort()).toEqual(files)
    expect(files.length).toBeGreaterThan(0)
  })

  it.each(routes)('$method $path goes through defineAdminHandler and answers 401 without a session', async ({ path, method, file }) => {
    const { isAdminHandler } = await import('../../server/utils/defineAdminHandler')
    const handler = (await import(/* @vite-ignore */ `${process.cwd()}/${file}.ts`)).default
    expect(isAdminHandler(handler)).toBe(true)
    const body = isOpenRoute(path) && path.endsWith('register') ? { user: { userName: 'Mac' }, verify: false } : undefined
    const { status, cookies } = await new Browser().call(handler, { method: method.toUpperCase(), body, params: path.includes(':id') ? { id: 'any' } : {} })
    // The routes a visitor may use expect a body.
    expect(status).toBe(isOpenRoute(path) && !body ? 400 : 401)
    expect(cookies).toEqual([])
  })

  it('refuses a body too large, or whose length is not announced', async () => {
    const { default: handler } = await import('../../server/api/admin/auth/authenticate.post')
    expect((await new Browser().call(handler, { headers: { 'content-length': '100001' } })).status).toBe(413)
    expect((await new Browser().call(handler, { headers: { 'transfer-encoding': 'chunked' } })).status).toBe(411)
  })
})

describe('defineAdminHandler', () => {
  it('lets nothing out of an unexpected error', async () => {
    const { defineAdminHandler } = await import('../../server/utils/defineAdminHandler')
    const { useDatabase } = await import('../../server/utils/database')
    const { contacts } = await import('../../server/database/schema')
    const contact = { firstName: 'Camille', lastName: 'Martin', email: 'camille@entreprise-a.example', company: 'Entreprise A', source: 'made up' }
    const handler = defineAdminHandler({ open: true }, async () => {
      await useDatabase().insert(contacts).values([contact, contact])
    })
    const lines: unknown[] = []
    const original = console.error
    console.error = (...line: unknown[]) => lines.push(line.join(' '))
    const answer = await new Browser().call(handler).finally(() => {
      console.error = original
    })
    expect(answer).toMatchObject({ status: 500, body: { message: 'Server error' }, data: undefined })
    expect(lines).toEqual(['[admin] unexpected error: error 23505 contacts_email_index'])
  })
})

describe('addresses of the private area', () => {
  it('are recognised however they are written', () => {
    for (const address of ['/admin', '/admin/', '/Admin/candidatures', '//admin', '/%61dmin/x', '/%2561dmin', '/admin%2Fx', '/en/admin/x']) {
      expect(areaPath(address), address).toMatchObject({ isApi: false })
    }
    for (const address of ['/api/admin', '/API/admin/x', '/api//admin/x', '/api%2fadmin/x']) expect(areaPath(address), address).toMatchObject({ isApi: true })
    expect(areaPath('/admin/setup/')?.path).toBe('/admin/setup')
  })

  it('are not mistaken for others', () => {
    for (const address of ['/', '/administration', '/en', '/projects/admin', '/api/administrators', '/%E0%A4%A']) expect(areaPath(address), address).toBeNull()
  })

  it('opens the sign-in and the registration, and nothing else', () => {
    expect(adminRoutes().map(({ path }) => path).filter(isOpenRoute).sort()).toEqual(['/api/admin/auth/authenticate', '/api/admin/auth/password', '/api/admin/auth/register', '/api/admin/auth/register-password'])
  })
})
