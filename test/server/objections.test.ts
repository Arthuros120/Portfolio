import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RequestEvent } from 'nuxt/server'
import { contactId } from '../../server/database/boardData'
import { applicationContacts, applications, auditLog, contacts, letters, mails, suppressions } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import { runtimeConfig } from './runtimeConfig'
import { area, useAreaDatabase } from './signedIn'

const FORM = 'application/x-www-form-urlencoded'
const BUTTON = 'confirm=yes'
const ONE_CLICK = 'List-Unsubscribe=One-Click'

useAreaDatabase()

beforeEach(async () => {
  await seedDatabase(area.test.url)
  await area.test.database.delete(suppressions)
})

/**
 * Posts to an objection link, as a browser or a mail application does: without a cookie, nor an origin of the site.
 * @param token The token of the address.
 * @param body What is posted.
 * @param options What differs.
 * @param options.type The type of the body.
 * @param options.language The language of the address.
 * @param options.headers Headers added.
 * @returns The status, the address it leads to and the body.
 */
async function object(token: string, body: string, options: { type?: string, language?: 'fr' | 'en', headers?: Record<string, string> } = {}) {
  const { type = FORM, language = 'fr', headers = {} } = options
  const { default: route } = language === 'fr' ? await import('../../server/routes/opposition/[token].post') : await import('../../server/routes/en/opposition/[token].post')
  const event = {
    req: { method: 'POST', headers: new Headers({ 'origin': 'null', 'content-type': type, 'content-length': String(body.length), ...headers }), text: async () => body },
    res: { status: 200, headers: new Headers() }, context: { params: { token } },
  }
  try {
    const text = await route(event as unknown as RequestEvent)
    return { status: event.res.status, location: event.res.headers.get('location'), text }
  }
  catch (error) {
    return { status: (error as { status: number }).status, location: null, text: '' }
  }
}

/**
 * Gives a contact its objection link, as a sending does.
 * @param index The number of the contact on the boards.
 * @returns The token.
 */
async function link(index: number): Promise<string> {
  const { hashedObjectionToken, objectionTokenOf } = await import('../../server/utils/objectionToken')
  const token = objectionTokenOf(contactId(index))
  await area.test.database.update(contacts).set({ objectionTokenHash: hashedObjectionToken(token) }).where(eq(contacts.id, contactId(index)))
  return token
}

/**
 * Reads a contact.
 * @param index The number of the contact on the boards.
 * @returns Its row, or undefined once deleted.
 */
const contact = async (index: number) => (await area.test.database.select().from(contacts).where(eq(contacts.id, contactId(index))))[0]

describe('the token', () => {
  it('is the same in every e-mail to a person, differs between people, and is stored hashed', async () => {
    const token = await link(1)
    expect(token).toMatch(/^[\w-]{43}$/)
    expect(await link(1)).toBe(token)
    expect(await link(2)).not.toBe(token)
    const kept = (await contact(1))!.objectionTokenHash
    expect(kept).toMatch(/^[0-9a-f]{64}$/)
    expect(kept).not.toContain(token)
  })
})

describe('an objection', () => {
  it.each([
    ['the button', BUTTON, FORM, 303, '/opposition/done'],
    ['a mail application', ONE_CLICK, FORM, 200, null],
    ['a mail application, in parts', '--x\r\nContent-Disposition: form-data; name="List-Unsubscribe"\r\n\r\nOne-Click\r\n--x--', 'multipart/form-data; boundary=x', 200, null],
  ])('from %s deletes the person with the e-mails and the letters, and is remembered', async (_name, body, type, status, location) => {
    const { database } = area.test
    const { email } = (await contact(1))!
    const others = await database.$count(contacts)
    const kept = await database.$count(applications)
    expect(await database.$count(mails, eq(mails.contactId, contactId(1)))).toBeGreaterThan(0)
    expect(await object(await link(1), body, { type })).toMatchObject({ status, location })
    expect(await contact(1)).toBeUndefined()
    expect(await database.$count(contacts)).toBe(others - 1)
    expect(await database.$count(applications)).toBe(kept)
    expect(await database.$count(mails, eq(mails.contactId, contactId(1)))).toBe(0)
    expect(await database.$count(letters, eq(letters.contactId, contactId(1)))).toBe(0)
    const { isSuppressed } = await import('../../server/utils/suppressions')
    expect(await isSuppressed(email)).toBe(true)
    expect(JSON.stringify(await database.select().from(suppressions))).not.toContain(email)
  })

  it('gets the same answer with a token used, unknown or malformed', async () => {
    const token = await link(1)
    const first = await object(token, BUTTON)
    const before = await area.test.database.$count(contacts)
    for (const other of [token, 'A'.repeat(43), 'done', '', `${'x'.repeat(5000)}`, '\0']) {
      expect(await object(other, BUTTON)).toEqual(first)
      expect(await object(other, ONE_CLICK)).toEqual({ status: 200, location: null, text: 'OK' })
    }
    expect(await area.test.database.$count(contacts)).toBe(before)
    expect(await area.test.database.$count(suppressions)).toBe(1)
  })

  it('comes back to the page in the language of the link', async () => {
    expect((await object(await link(1), BUTTON, { language: 'en' })).location).toBe('/en/opposition/done')
  })

  it('leaves in the log that somebody objected, and nothing of who', async () => {
    // The log keeps the objections of the tests before: nothing can be taken out of it.
    const before = await area.test.database.$count(auditLog)
    await object(await link(1), BUTTON, { headers: { 'x-real-ip': '192.0.2.9', 'user-agent': 'Safari' } })
    await object('unknown', BUTTON)
    const entries = await area.test.database.select().from(auditLog).orderBy(auditLog.id).offset(before)
    expect(entries).toEqual([expect.objectContaining({ action: 'contact.objected', target: null, result: 'ok', ipHash: null, browser: null })])
  })

  it('needs a confirmation: anything else changes nothing', async () => {
    const token = await link(1)
    for (const body of ['', 'confirm=no', 'x=List-Unsubscribe', 'List-Unsubscribe=One-Clic']) expect((await object(token, body)).status).toBe(400)
    expect((await object(token, BUTTON, { headers: { 'content-length': '100000' } })).status).toBe(413)
    expect((await object(token, BUTTON, { headers: { 'transfer-encoding': 'chunked' } })).status).toBe(411)
    expect(await contact(1)).toBeDefined()
  })

  it('keeps the person when the address cannot be remembered: both, or neither', async () => {
    const { recordObjection } = await import('../../server/repositories/objections')
    const { hashedObjectionToken } = await import('../../server/utils/objectionToken')
    const token = await link(1)
    const failure = vi.fn(() => {
      throw new Error('no key')
    })
    await expect(recordObjection(hashedObjectionToken(token), failure)).rejects.toThrow('no key')
    expect(await contact(1)).toBeDefined()
  })

  it('is recorded although a change of an application held the person at the same time', async () => {
    const token = await link(1)
    const { database } = area.test
    const [position] = await database.select({ id: applicationContacts.applicationId }).from(applicationContacts).where(eq(applicationContacts.contactId, contactId(1)))
    let answer: ReturnType<typeof object> | undefined
    const change = database.transaction(async (transaction) => {
      await transaction.select().from(applications).where(eq(applications.id, position!.id)).for('update')
      answer = object(token, BUTTON)
      // Time for the objection to hold the person and wait for the application, which this transaction holds.
      await new Promise(resolve => setTimeout(resolve, 300))
      await transaction.select().from(contacts).where(eq(contacts.id, contactId(1))).for('update')
    })
    await Promise.allSettled([change])
    expect((await answer!).status).toBe(303)
    expect(await contact(1)).toBeUndefined()
  })

  it('does not exist while the area is closed', async () => {
    const token = await link(1)
    const { databaseUrl } = runtimeConfig
    runtimeConfig.databaseUrl = ''
    expect((await object(token, BUTTON)).status).toBe(404)
    runtimeConfig.databaseUrl = databaseUrl
  })
})
