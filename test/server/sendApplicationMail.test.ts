import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { and, eq, ne } from 'drizzle-orm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applicationId, contactId } from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, auditLog, contacts, letters, mails, sessions } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { OutgoingMail } from '../../server/utils/sendMail'
import { DAILY_MAIL_CAP, proposedTemplate, SENDING_LENGTH } from '../../shared/admin/mails'
import type { Composer, MailDraft, MailPreview, SentMail } from '../../shared/admin/mails'
import { CV_FILES } from '../../shared/cv/files'
import type { Browser, CallResult } from './areaRequests'
import siteContent from './mailContent'
import './mailRenderer'
import { runtimeConfig } from './runtimeConfig'
import { area, openBrowser, useAreaDatabase } from './signedIn'

// Writing and sending an e-mail (Spec 22, issue 250). The e-mails are caught in a folder; nobody in them exists.

useAreaDatabase()

/** An offer not answered yet, to which a person is added. */
const offer = applicationId(6)
const person = contactId(1)
const next = { nextAction: 'Relancer', nextActionAt: '2027-01-04T23:00:00.000Z' }
const typed: MailDraft = {
  template: 'application', language: 'fr', subject: 'Candidature : product owner', preheader: 'Avec mon CV.', message: 'Bonjour.\n\nJe vous écris.\nVoilà.',
  brief: false, cvFile: 'site-one-page-fr', metOn: null,
}

let browser: Browser
beforeEach(async () => {
  await seedDatabase(area.test.url)
  await area.test.database.delete(applicationContacts).where(eq(applicationContacts.applicationId, offer))
  await area.test.database.insert(applicationContacts).values({ applicationId: offer, contactId: person, isMain: true })
  await area.test.database.delete(mails).where(ne(mails.applicationId, applicationId(1)))
  runtimeConfig.mail = { ...runtimeConfig.mail, from: 'bonjour@site.example', folder: await mkdtemp(join(tmpdir(), 'mails-')) }
  packCvs(CV_FILES.map(({ fileName }) => fileName))
  browser = await openBrowser()
})
afterEach(() => rm(runtimeConfig.mail.folder, { recursive: true, force: true }))

/**
 * Stands in for the files packed in the server.
 * @param names The CVs it has.
 */
function packCvs(names: string[]) {
  vi.stubGlobal('useStorage', () => ({
    getItem: async () => ({ builtOn: '2026-12-20', files: names }),
    getItemRaw: async (name: string) => names.includes(name) ? new TextEncoder().encode(name) : null,
  }))
}

const ROUTES = {
  open: () => import('../../server/api/admin/applications/[id]/mail.get'),
  save: () => import('../../server/api/admin/applications/[id]/mail.put'),
  read: () => import('../../server/api/admin/mails/[id].get'),
  send: () => import('../../server/api/admin/mails/[id]/send.post'),
  test: () => import('../../server/api/admin/mails/[id]/test.post'),
  settle: () => import('../../server/api/admin/mails/[id]/settle.post'),
}

/**
 * Calls a route of the e-mails.
 * @param name The route.
 * @param id What it is about.
 * @param body What it is sent.
 * @returns The answer.
 */
async function call<Body = Record<string, unknown>>(name: keyof typeof ROUTES, id: string, body?: unknown): Promise<Omit<CallResult, 'body'> & { body: Body }> {
  const method = name === 'open' || name === 'read' ? 'GET' : name === 'save' ? 'PUT' : 'POST'
  return await browser.call((await ROUTES[name]()).default, { method, params: { id }, body }) as unknown as Omit<CallResult, 'body'> & { body: Body }
}

/**
 * Saves a draft.
 * @param changes What differs from the usual one.
 * @param application The application.
 * @param contact The person.
 * @returns What the composer shows.
 */
const save = async (changes: Partial<MailDraft> = {}, application = offer, contact = person) =>
  (await call<MailPreview>('save', application, { contactId: contact, ...typed, ...changes })).body

/**
 * Reads what was caught.
 * @returns The e-mails.
 */
const caught = async () => Promise.all((await readdir(runtimeConfig.mail.folder)).map(async name => JSON.parse(await readFile(join(runtimeConfig.mail.folder, name), 'utf8')) as OutgoingMail))

/**
 * Reads the stored e-mail.
 * @param id The e-mail.
 * @returns Its row.
 */
const stored = async (id: string) => (await area.test.database.select().from(mails).where(eq(mails.id, id)))[0]!

/**
 * Fills the day with e-mails sent.
 * @param total How many.
 */
async function sendToday(total: number) {
  await area.test.database.insert(mails).values(Array.from({ length: total }, () => ({
    applicationId: applicationId(2), contactId: contactId(2), template: 'first-contact' as const, language: 'fr' as const, subject: 'x', state: 'sent' as const, sentAt: new Date(),
  })))
}

describe('the composer', () => {
  it('opens with the people, the template that fits and a subject that names the job', async () => {
    const { body } = await call<Composer>('open', offer)
    expect(body).toMatchObject({
      application: { jobTitle: 'Product owner', status: 'to-prepare', followUps: 0 }, template: 'application', mails: [],
      people: [{ id: person, name: 'Camille Martin', email: 'camille.martin@entreprise-a.example', language: 'fr' }],
      from: 'bonjour@site.example', replyTo: siteContent.contact.email,
    })
    expect(body.subjects.fr.application).toBe('Candidature : Product owner')
    expect((await call('open', applicationId(99))).status).toBe(404)
  })

  it('proposes a template from the state of the application', () => {
    const sentAt = '2026-12-01'
    expect(proposedTemplate({ kind: 'offer', status: 'to-prepare', sentAt: null })).toBe('application')
    expect(proposedTemplate({ kind: 'spontaneous', status: 'to-prepare', sentAt: null })).toBe('first-contact')
    expect(proposedTemplate({ kind: 'offer', status: 'sent', sentAt })).toBe('follow-up')
    expect(proposedTemplate({ kind: 'offer', status: 'interview', sentAt })).toBe('thank-you')
  })

  it('keeps one draft per person, and shows it as it would leave', async () => {
    const [first, second] = await Promise.all([save(), save()])
    expect(second.id).toBe(first.id)
    const changed = await save({ message: '<b>gras</b>' })
    expect(changed.id).toBe(first.id)
    expect(changed.seen).not.toBe(first.seen)
    expect(changed.html).toContain('&lt;b&gt;gras')
    expect(changed).toMatchObject({ refusals: [], sentToday: 0 })
    const { body } = await call<Composer>('open', offer)
    expect(body.mails).toEqual([expect.objectContaining({ ...typed, message: '<b>gras</b>', state: 'draft', contactId: person })])
    expect(await caught()).toEqual([])
  })
})

describe('a sending', () => {
  it('leaves once, to the person, with the CV, and moves the application', async () => {
    const { id, seen } = await save()
    const { status, body } = await call('send', id, { seen, ...next })
    expect([status, body]).toEqual([200, { state: 'sent' }])
    const [message, ...others] = await caught()
    expect(others).toEqual([])
    expect(message).toMatchObject({
      from: { name: 'Arthur Hamelin', address: 'bonjour@site.example' }, to: { name: 'Camille Martin', address: 'camille.martin@entreprise-a.example' },
      replyTo: siteContent.contact.email, subject: typed.subject, headers: {}, attachments: [{ fileName: 'arthur-hamelin-cv-fr.pdf', type: 'application/pdf' }],
    })
    const mail = await stored(id)
    expect(mail).toMatchObject({ state: 'sent', html: message!.html, text: message!.text, error: null })
    const [application] = await area.test.database.select().from(applications).where(eq(applications.id, offer))
    expect(application).toMatchObject({ status: 'sent', sentVia: 'site-mail', sentAt: mail.sentAt, cvFile: typed.cvFile, cvBuiltOn: '2026-12-20', nextAction: 'Relancer' })
    const steps = await area.test.database.select().from(applicationEvents).where(and(eq(applicationEvents.applicationId, offer), eq(applicationEvents.mailId, id)))
    expect(steps).toEqual([expect.objectContaining({ type: 'sent', contactId: person, status: 'sent' })])
    const [entry] = (await area.test.database.select().from(auditLog).where(eq(auditLog.action, 'mail.sent')).orderBy(auditLog.id)).slice(-1)
    expect(entry).toMatchObject({ target: 'c…@entreprise-a.example', result: 'ok' })
    expect((await call<SentMail>('read', id)).body).toMatchObject({ subject: typed.subject, name: 'Camille Martin', jobTitle: 'Product owner', html: mail.html })
    expect((await call('send', id, { seen, ...next })).data).toEqual({ reason: 'already' })
  })

  it('leaves once when he clicks twice', async () => {
    const { id, seen } = await save()
    const answers = await Promise.all([call('send', id, { seen, ...next }), call('send', id, { seen, ...next })])
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 409])
    expect(await caught()).toHaveLength(1)
  })

  it('waits for whoever holds the person, without blocking them on the e-mail', async () => {
    const { id, seen } = await save()
    const { sendApplicationMail } = await import('../../server/utils/sendApplicationMail')
    let other: Promise<unknown> | undefined
    const { state } = await sendApplicationMail(id, seen, {}, async () => {
      await new Promise<void>((resolve) => {
        other = area.test.database.transaction(async (transaction) => {
          await transaction.select().from(contacts).where(eq(contacts.id, person)).for('update')
          resolve()
          // Long enough for the e-mail to be noted as sent, or to wait for the person.
          await new Promise(wake => setTimeout(wake, 300))
          await transaction.select().from(mails).where(eq(mails.id, id)).for('update')
        })
      })
      return { id: 'sent' }
    })
    await other
    expect(state).toBe('sent')
  })

  it('carries the objection link in its foot and its headers when nobody asked for it', async () => {
    await area.test.database.update(applications).set({ kind: 'spontaneous' }).where(eq(applications.id, offer))
    const preview = await save({ template: 'first-contact', cvFile: null })
    expect(preview.html).toContain('/opposition/apercu')
    expect((await area.test.database.select().from(contacts).where(eq(contacts.id, person)))[0]!.objectionTokenHash).toBeNull()
    await call('send', preview.id, { seen: preview.seen, ...next })
    const [message] = await caught()
    const { hashedObjectionToken, objectionTokenOf } = await import('../../server/utils/objectionToken')
    const link = `https://arthurhamelin.fr/opposition/${objectionTokenOf(person)}`
    expect(message!.html).toContain(link)
    expect(message!.headers).toEqual({ 'List-Unsubscribe': `<${link}>, <mailto:${siteContent.contact.email}?subject=Opposition>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' })
    expect(message!.attachments).toEqual([])
    // What is kept holds no working link.
    const { html, text } = await stored(preview.id)
    expect(html).toContain('/opposition/apercu')
    expect(html + text).not.toContain(objectionTokenOf(person))
    expect((await area.test.database.select().from(contacts).where(eq(contacts.id, person)))[0]!.objectionTokenHash).toBe(hashedObjectionToken(objectionTokenOf(person)))
  })

  it('adds a follow-up without touching how the application first left; thanks add no step', async () => {
    const target = applicationId(1)
    const before = (await area.test.database.select().from(applications).where(eq(applications.id, target)))[0]!
    const followUp = await save({ template: 'follow-up', cvFile: null }, target)
    await call('send', followUp.id, { seen: followUp.seen, nextAction: 'Dernière relance' })
    const after = (await area.test.database.select().from(applications).where(eq(applications.id, target)))[0]!
    expect(after).toMatchObject({ status: 'sent', sentAt: before.sentAt, cvFile: before.cvFile, nextAction: 'Dernière relance' })
    const steps = await area.test.database.$count(applicationEvents, eq(applicationEvents.applicationId, target))
    const thanks = await save({ template: 'thank-you', cvFile: null, metOn: '2026-12-18' }, target)
    expect(thanks.id).not.toBe(followUp.id)
    expect((await call('send', thanks.id, { seen: thanks.seen })).status).toBe(200)
    expect(await area.test.database.$count(applicationEvents, eq(applicationEvents.applicationId, target))).toBe(steps)
  })
})

describe('the text of the letter', () => {
  const paragraphs = ['Je vous écris\nau sujet du poste de chef de projet.', '', 'Votre équipe me plaît.', '']
  /**
   * Gives a letter to the offer.
   * @param changes What differs from a letter that is ready.
   * @returns Its id.
   */
  const addLetter = async (changes: Partial<typeof letters.$inferInsert> = {}) => {
    await area.test.database.delete(letters).where(eq(letters.applicationId, offer))
    const [letter] = await area.test.database.insert(letters).values({
      applicationId: offer, contactId: person, recipient: [], language: 'fr', style: 'site', placeAndDate: '', subject: 'Candidature', greeting: 'Bonjour,', closing: 'Merci.', paragraphs, ...changes,
    }).returning({ id: letters.id })
    return letter!.id
  }

  it('is offered to the composer, once it is ready to leave', async () => {
    const id = await addLetter()
    const offered = { id, language: 'fr', message: 'Je vous écris\nau sujet du poste de chef de projet.\n\nVotre équipe me plaît.', refusal: null }
    expect((await call<Composer>('open', offer)).body.letter).toEqual(offered)
    for (const [refusal, changes] of [
      ['bracket', { paragraphs: ['Chez [entreprise].', '', 'Oui.', ''] }], ['motivation', { paragraphs: ['Oui.', '', ' ', ''] }], ['unread', { draftedByModel: true }],
    ] as const) {
      await addLetter({ ...changes, paragraphs: 'paragraphs' in changes ? [...changes.paragraphs] : paragraphs })
      expect((await call<Composer>('open', offer)).body.letter).toMatchObject({ refusal, message: '' })
    }
  })

  it.each([
    ['sent', 'Je vous écris au sujet du poste de chef de projet.\n\nUne autre fin.'],
    ['draft', 'Votre équipe me plaît.'],
  ])('leaves the letter %s with this message: %s', async (state, message) => {
    const letterId = await addLetter()
    const { id, seen } = await save({ message })
    expect((await call('send', id, { seen, ...next })).status).toBe(200)
    const [letter] = await area.test.database.select().from(letters).where(eq(letters.id, letterId))
    expect(letter).toMatchObject({ state, sentAt: state === 'sent' ? (await stored(id)).sentAt : null })
  })
})

describe('what is refused', () => {
  /**
   * Tries to send, and checks that nothing left.
   * @param id The e-mail.
   * @param seen Its mark.
   * @returns The answer.
   */
  async function refusal(id: string, seen: string) {
    const answer = await call('send', id, { seen, ...next })
    expect(await caught()).toEqual([])
    expect((await stored(id)).state).toBe('draft')
    return answer
  }

  it('without a check of the passkey less than five minutes old', async () => {
    const { id, seen } = await save()
    await area.test.database.update(sessions).set({ freshAt: new Date(Date.now() - 6 * 60_000) })
    expect(await refusal(id, seen)).toMatchObject({ status: 403, data: { reason: 'fresh-sign-in' } })
    expect((await call('test', id)).status).toBe(403)
    expect((await call('settle', id, { hasLeft: false })).status).toBe(403)
  })

  it('to a person who is not on the application', async () => {
    expect((await call('save', offer, { contactId: contactId(2), ...typed })).data).toEqual({ reason: 'not-on-application' })
    const { id, seen } = await save()
    await area.test.database.delete(applicationContacts).where(eq(applicationContacts.applicationId, offer))
    expect((await refusal(id, seen)).data).toEqual({ reason: 'not-on-application' })
  })

  it('to somebody who objected, even since the draft was read', async () => {
    const { id, seen } = await save()
    const { suppress } = await import('../../server/utils/suppressions')
    await suppress('camille.martin@entreprise-a.example')
    expect((await refusal(id, seen)).data).toEqual({ reason: 'objected' })
    expect((await save()).refusals).toEqual(['objected'])
  })

  it('beyond the daily cap, and one of two sent at once at the twentieth', async () => {
    await sendToday(DAILY_MAIL_CAP - 1)
    const [first, second] = [await save(), await save({ template: 'follow-up' }, applicationId(1))]
    const answers = await Promise.all([first, second].map(({ id, seen }) => call('send', id, { seen, ...next })))
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 409])
    expect(answers.find(({ status }) => status === 409)!.data).toEqual({ reason: 'cap' })
    expect(await caught()).toHaveLength(1)
    const third = await save({ template: 'follow-up' }, applicationId(1))
    expect(third).toMatchObject({ sentToday: 20, refusals: ['cap'] })
  })

  it('a third follow-up', async () => {
    await area.test.database.insert(applicationEvents).values([{ applicationId: offer, type: 'follow-up' }, { applicationId: offer, type: 'follow-up' }])
    const { id, seen } = await save({ template: 'follow-up' })
    expect((await refusal(id, seen)).data).toEqual({ reason: 'follow-ups' })
  })

  it('a third follow-up while the second is leaving', async () => {
    await area.test.database.insert(applicationEvents).values({ applicationId: offer, type: 'follow-up' })
    await area.test.database.insert(mails).values({ applicationId: offer, contactId: contactId(2), template: 'follow-up', language: 'fr', subject: 'Relance', state: 'sending', attemptedAt: new Date() })
    const { id, seen } = await save({ template: 'follow-up' })
    expect((await refusal(id, seen)).data).toEqual({ reason: 'follow-ups' })
  })

  it.each([
    ['placeholder', { message: 'Je vous écris au sujet du poste de [poste].' }],
    ['placeholder', { subject: 'Candidature [poste]' }],
    ['header', { subject: 'Candidature\r\nBcc: autre@site.example' }],
    ['incomplete', { subject: ' ' }],
    ['incomplete', { message: '\n' }],
    ['cv', { cvFile: null }],
    ['cv', { cvFile: 'site-one-page-en' as const }],
  ])('for its content: %s', async (reason, changes) => {
    const { id, seen, refusals } = await save(changes)
    expect(refusals).toContain(reason)
    expect((await refusal(id, seen)).data).toEqual({ reason })
  })

  it('an address that is not one', async () => {
    await area.test.database.update(contacts).set({ email: 'a@site.example, b@site.example' }).where(eq(contacts.id, person))
    const { id, seen } = await save()
    expect((await refusal(id, seen)).data).toEqual({ reason: 'address' })
  })

  it('a CV given by a path, an address or HTML in the request', async () => {
    for (const extra of [{ cvFile: '../../etc/passwd' }, { cvFile: 'arthur-hamelin-cv-fr.pdf' }, { to: 'autre@site.example' }, { html: '<p>' }]) {
      expect((await call('save', offer, { contactId: person, ...typed, ...extra })).status).toBe(400)
    }
    const { id, seen } = await save()
    expect((await call('send', id, { seen, to: 'autre@site.example' })).status).toBe(400)
    packCvs([])
    expect((await refusal(id, seen)).data).toEqual({ reason: 'cv-missing' })
  })

  it('an e-mail that changed since he read it', async () => {
    const { id, seen } = await save()
    await save({ message: 'Autre chose.' })
    expect((await refusal(id, seen)).data).toEqual({ reason: 'changed' })
    const again = await save()
    await area.test.database.update(contacts).set({ email: 'autre@entreprise-a.example' }).where(eq(contacts.id, person))
    expect((await refusal(again.id, again.seen)).data).toEqual({ reason: 'changed' })
  })

  it('everything while no mailbox is set', async () => {
    const { folder } = runtimeConfig.mail
    runtimeConfig.mail = { ...runtimeConfig.mail, from: '', folder }
    const { id, seen } = await save()
    expect((await refusal(id, seen)).data).toEqual({ reason: 'not-ready' })
  })
})

describe('a mail server that fails', () => {
  /**
   * Sends with a transport that fails.
   * @param error What it throws.
   * @returns The e-mail and how it ended.
   */
  async function failing(error: Error) {
    const { id, seen } = await save()
    const { sendApplicationMail } = await import('../../server/utils/sendApplicationMail')
    return { id, result: await sendApplicationMail(id, seen, {}, () => Promise.reject(error)) }
  }

  it('leaves the e-mail to be sent again when it refused it', async () => {
    const { MailNotSent } = await import('../../server/utils/sendMail')
    const { id, result } = await failing(new MailNotSent('550 refused'))
    expect(result.state).toBe('failed')
    expect(await stored(id)).toMatchObject({ state: 'failed', error: '550 refused', sentAt: null })
    expect((await save()).sentToday).toBe(0)
    const { seen } = await save()
    expect((await call('send', id, { seen, ...next })).body).toEqual({ state: 'sent' })
  })

  it('keeps the e-mail as leaving when its answer is lost, until he says what happened', async () => {
    const { id, result } = await failing(new Error('Timeout'))
    expect(result.state).toBe('sending')
    expect((await call('save', offer, { contactId: person, ...typed })).data).toEqual({ reason: 'already' })
    expect((await call('send', id, { seen: 'a'.repeat(64) })).data).toEqual({ reason: 'already' })
    expect((await call('settle', id, { hasLeft: true })).status).toBe(409)
    const { body } = await call<Composer>('open', offer)
    expect(body.mails[0]).toMatchObject({ id, state: 'sending' })
    await area.test.database.update(mails).set({ attemptedAt: new Date(Date.now() - SENDING_LENGTH - 1000) }).where(eq(mails.id, id))
    expect((await call('settle', id, { hasLeft: true, ...next })).body).toEqual({ state: 'sent' })
    expect((await area.test.database.select().from(applications).where(eq(applications.id, offer)))[0]).toMatchObject({ status: 'sent', nextAction: 'Relancer' })
    expect((await call('settle', id, { hasLeft: false })).status).toBe(409)
  })

  it('ignores the late answer of an attempt he settled', async () => {
    const { id, seen } = await save()
    const { sendApplicationMail } = await import('../../server/utils/sendApplicationMail')
    const late = await sendApplicationMail(id, seen, {}, async () => {
      await area.test.database.update(mails).set({ attemptedAt: new Date(Date.now() - SENDING_LENGTH - 1000) }).where(eq(mails.id, id))
      await call('settle', id, { hasLeft: false })
      await area.test.database.update(mails).set({ state: 'sending', attemptedAt: new Date(Date.now() + 1000) }).where(eq(mails.id, id))
      return { id: 'late' }
    })
    expect(late.state).toBe('sending')
    expect(await stored(id)).toMatchObject({ state: 'sending', providerMessageId: null })
  })

  it('lets him send again what did not leave', async () => {
    const { id } = await failing(new Error('Timeout'))
    await area.test.database.update(mails).set({ attemptedAt: new Date(Date.now() - SENDING_LENGTH - 1000) }).where(eq(mails.id, id))
    expect((await call('settle', id, { hasLeft: false })).body).toEqual({ state: 'failed' })
    expect((await save()).refusals).toEqual([])
  })
})

describe('a test', () => {
  it('goes to his own address, changes nothing and does not count', async () => {
    const { id } = await save({ message: 'Encore [à compléter].' })
    expect((await call('test', id)).body).toEqual({ sentTo: siteContent.contact.email })
    expect((await caught())[0]).toMatchObject({ to: { address: siteContent.contact.email }, subject: typed.subject })
    expect(await stored(id)).toMatchObject({ state: 'draft', attemptedAt: null })
    expect((await save()).sentToday).toBe(0)
    expect((await call('test', id, { to: 'autre@site.example' })).status).toBe(400)
  })
})
