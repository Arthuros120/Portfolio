import { and, eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { applicationId, boardLetters, contactId } from '../../server/database/boardData'
import { applicationContacts, applicationEvents, applications, contacts, letterBlocks, letters } from '../../server/database/schema'
import { seedDatabase } from '../../server/database/seed'
import type { LetterBlock, LetterDraft, LetterList, OpenedLetter } from '../../shared/admin/letterRows'
import type { Browser } from './areaRequests'
import { area, openBrowser, useAreaDatabase } from './signedIn'

// The letters and their base paragraphs on their routes (Spec 26).

useAreaDatabase()

const LETTER = boardLetters[0]!.id!
/** An application without a letter, and its main contact. */
const FREE = applicationId(2)
const NOBODY = '00000000-0000-4000-8000-00000000dead'

let browser: Browser
beforeEach(async () => {
  await seedDatabase(area.test.url)
  browser = await openBrowser()
})

const ROUTES = {
  list: ['GET', () => import('../../server/api/admin/letters/index.get')],
  create: ['POST', () => import('../../server/api/admin/letters/index.post')],
  open: ['GET', () => import('../../server/api/admin/letters/[id].get')],
  save: ['PUT', () => import('../../server/api/admin/letters/[id].put')],
  export: ['POST', () => import('../../server/api/admin/letters/[id]/export.post')],
  markSent: ['POST', () => import('../../server/api/admin/letters/[id]/sent.post')],
  remove: ['DELETE', () => import('../../server/api/admin/letters/[id].delete')],
  duplicate: ['POST', () => import('../../server/api/admin/letters/[id]/duplicate.post')],
  blocks: ['GET', () => import('../../server/api/admin/letter-blocks/index.get')],
  addBlock: ['POST', () => import('../../server/api/admin/letter-blocks/index.post')],
  saveBlock: ['PATCH', () => import('../../server/api/admin/letter-blocks/[id].patch')],
  removeBlock: ['DELETE', () => import('../../server/api/admin/letter-blocks/[id].delete')],
  applications: ['GET', () => import('../../server/api/admin/applications/index.get')],
} as const

/**
 * Calls a route.
 * @param name The route.
 * @param request What it is given.
 * @param request.params The ids of its address.
 * @param request.body What is sent.
 * @param request.query What is asked.
 * @returns The answer, its body as the browser receives it.
 */
async function call<Body = Record<string, unknown>>(name: keyof typeof ROUTES, request: { params?: Record<string, string>, body?: unknown, query?: Record<string, string> } = {}) {
  const [method, load] = ROUTES[name]
  const answer = await browser.call((await load()).default as never, { method, ...request })
  return { status: answer.status, body: JSON.parse(JSON.stringify(answer.body)) as Body }
}

/**
 * Reads a letter.
 * @param id Its id.
 * @returns The letter.
 */
const open = async (id: string) => (await call<OpenedLetter>('open', { params: { id } })).body

describe('the list', () => {
  it('shows the last changed first, with its application and its contact', async () => {
    const { rows, counts, next } = (await call<LetterList>('list')).body
    expect(counts).toEqual({ draft: 1, exported: 1, sent: 1 })
    expect(next).toBeNull()
    expect(rows.map(({ company, state }) => [company, state])).toEqual([['Entreprise A', 'draft'], ['Entreprise D', 'exported'], ['Agence E', 'sent']])
    expect(rows[0]).toEqual({
      id: LETTER, applicationId: applicationId(1), company: 'Entreprise A', jobTitle: 'Chef de projet IT', contact: 'Camille Martin',
      language: 'fr', style: 'site', state: 'draft', updatedAt: '2026-12-21T08:20:00.000Z', exportedAt: null, sentAt: null,
    })
  })

  it('filters by state and searches the job and the company', async () => {
    expect((await call<LetterList>('list', { query: { state: 'sent' } })).body).toMatchObject({ rows: [{ company: 'Agence E' }], counts: { draft: 1, exported: 1, sent: 1 } })
    expect((await call<LetterList>('list', { query: { search: 'entreprise d' } })).body).toMatchObject({ rows: [{ company: 'Entreprise D' }], counts: { draft: 0, exported: 1, sent: 0 } })
    expect((await call<LetterList>('list', { query: { search: '%' } })).body.rows).toEqual([])
    expect((await call('list', { query: { state: 'lost' } })).status).toBe(400)
    expect((await call('list', { query: { after: 'x' } })).status).toBe(400)
  })

  it('gives every letter once, a page at a time', async () => {
    const many = Array.from({ length: 41 }, (_unused, index) => ({ id: crypto.randomUUID(), jobTitle: `Poste ${index}`, company: 'Entreprise Z', kind: 'offer' as const }))
    await area.test.database.insert(applications).values(many)
    const { id: _id, applicationId: _applicationId, ...text } = boardLetters[0]!
    // At the same moment: the id settles their order.
    await area.test.database.insert(letters).values(many.map(({ id }) => ({ ...text, contactId: null, applicationId: id })))
    const seen: string[] = []
    let after: string | null = null
    do {
      const { rows, next }: LetterList = (await call<LetterList>('list', { query: after ? { after } : {} })).body
      seen.push(...rows.map(({ id }) => id))
      after = next
    } while (after)
    expect(seen).toHaveLength(44)
    expect(new Set(seen).size).toBe(44)
  })
})

describe('a new letter', () => {
  it('opens with the company, the job, the person, the language and the default paragraphs', async () => {
    const [application] = await area.test.database.select().from(applications).where(eq(applications.id, FREE))
    const { status, body } = await call<{ id: string }>('create', { body: { applicationId: FREE } })
    expect(status).toBe(200)
    const letter = await open(body.id)
    expect(letter).toMatchObject({ applicationId: FREE, company: application!.company, jobTitle: application!.jobTitle, contactId: contactId(2), state: 'draft', style: 'site', placeAndDate: '', draftedByModel: false, reviewed: false })
    expect(letter.paragraphs).toHaveLength(4)
    expect(letter.paragraphs[0]).toContain(application!.company)
    expect(letter.paragraphs[2]).toBe('')
    expect(JSON.stringify(letter)).not.toMatch(/\[(poste|entreprise)\]/)
    expect(letter.recipient).toContain(application!.company)
    const [after] = await area.test.database.select().from(applications).where(eq(applications.id, FREE))
    expect(after!.updatedAt.getTime()).toBeGreaterThan(application!.updatedAt.getTime())
  })

  it('is in the language of the main contact, and stands without one', async () => {
    await area.test.database.update(contacts).set({ language: 'en' }).where(eq(contacts.id, contactId(2)))
    const english = await open((await call<{ id: string }>('create', { body: { applicationId: FREE } })).body.id)
    expect(english).toMatchObject({ language: 'en', greeting: 'Dear Hiring Manager,', closing: 'Yours sincerely,' })
    expect(english.paragraphs[0]).toMatch(/^I am writing about/)
    await area.test.database.delete(applicationContacts).where(eq(applicationContacts.applicationId, applicationId(3)))
    expect(await open((await call<{ id: string }>('create', { body: { applicationId: applicationId(3) } })).body.id)).toMatchObject({ language: 'fr', contactId: null })
  })

  it('is the only one of its application, even asked twice at once', async () => {
    const answers = await Promise.all([1, 2, 3].map(() => call('create', { body: { applicationId: FREE } })))
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 409, 409])
    expect(await area.test.database.$count(letters, eq(letters.applicationId, FREE))).toBe(1)
    expect((await call('create', { body: { applicationId: applicationId(1) } })).status).toBe(409)
    expect((await call('create', { body: { applicationId: NOBODY } })).status).toBe(404)
    expect((await call('create', { body: { applicationId: FREE, state: 'sent' } })).status).toBe(400)
  })

  it('is offered for the applications without a letter only', async () => {
    const { rows } = (await call<{ rows: { id: string }[] }>('applications', { query: { letter: 'none' } })).body
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.map(({ id }) => id)).not.toContain(applicationId(1))
    expect((await call('applications', { query: { letter: 'some' } })).status).toBe(400)
  })
})

describe('a letter', () => {
  it('is copied for another application, as a draft without the first names', async () => {
    const answer = await call<{ id: string }>('duplicate', { params: { id: LETTER }, body: { applicationId: FREE } })
    expect(answer.status).toBe(200)
    const copy = await open(answer.body.id)
    expect(copy).toMatchObject({ applicationId: FREE, state: 'draft', reviewed: false, exportedAt: null, sentAt: null, contactId: contactId(2) })
    expect(JSON.stringify([copy.paragraphs[0], copy.recipient, copy.subject])).not.toMatch(/Entreprise A|Martin/)
    expect((await call('duplicate', { params: { id: LETTER }, body: { applicationId: FREE } })).status).toBe(409)
    expect((await call('duplicate', { params: { id: LETTER }, body: { applicationId: applicationId(1) } })).status).toBe(409)
    expect((await call('duplicate', { params: { id: NOBODY }, body: { applicationId: applicationId(3) } })).status).toBe(404)
    expect((await call('duplicate', { params: { id: LETTER }, body: { applicationId: NOBODY } })).status).toBe(404)
  })

  it('is deleted alone: its application stays, and can have another one', async () => {
    expect((await call('remove', { params: { id: LETTER } })).status).toBe(200)
    expect((await call('remove', { params: { id: LETTER } })).status).toBe(404)
    expect((await call('open', { params: { id: LETTER } })).status).toBe(404)
    expect((await call('open', { params: { id: 'x' } })).status).toBe(404)
    expect(await area.test.database.$count(applications, eq(applications.id, applicationId(1)))).toBe(1)
    expect((await call('create', { body: { applicationId: applicationId(1) } })).status).toBe(200)
  })
})

describe('the editor', () => {
  const DRAFT: LetterDraft = { style: 'plain', language: 'fr', subject: 'Candidature', greeting: 'Bonjour,', paragraphs: ['Accroche. ', 'Parcours.\n\nSuite.', 'Motivation.', ''], closing: 'Merci.' }
  const params = { id: LETTER }

  /**
   * Saves a text over the letter as it is now.
   * @param changes What differs from the usual text.
   * @param id The letter.
   * @returns The answer.
   */
  const save = async (changes: Record<string, unknown> = {}, id = LETTER) => call('save', { params: { id }, body: { ...DRAFT, readAt: (await open(LETTER)).updatedAt, ...changes } })

  it('opens with who signs, and facts of both languages with their file', async () => {
    const { sender, facts, kind, offerReference } = await open(LETTER)
    expect(sender.fr.role).toBe('Chef de projet IT')
    expect(sender.en.role).toBe('IT project manager')
    expect(facts.fr[0]).toEqual({ text: 'Chef de projet chez Enedis, à Nantes, depuis novembre 2026', file: 'path.yaml' })
    expect(facts.en).toHaveLength(facts.fr.length)
    expect(kind).toBe('offer')
    expect(offerReference).toBeTypeOf('string')
    // Never a phone number nor a postal address: nothing of legal.yaml.
    expect(JSON.stringify({ sender, facts })).not.toMatch(/siret|phone|\+33/i)
  })

  it('saves the text as it is typed, for the main contact of now', async () => {
    await area.test.database.update(contacts).set({ lastName: 'Durand' }).where(eq(contacts.id, contactId(1)))
    expect((await open(LETTER)).recipient[0]).toBe('Camille Durand')
    const { status, body } = await save()
    expect(status).toBe(200)
    expect(body).toMatchObject({ state: 'draft', recipient: ['Camille Durand', 'Responsable recrutement', 'Entreprise A', 'Nantes'] })
    expect(await open(LETTER)).toMatchObject(DRAFT)
  })

  it('refuses what is over the bounds or unknown', async () => {
    const [first, ...others] = DRAFT.paragraphs
    const changes = [
      { subject: 'x'.repeat(141) }, { greeting: 'x'.repeat(121) }, { closing: 'x'.repeat(301) }, { paragraphs: others }, { paragraphs: [...DRAFT.paragraphs, 'x'] },
      { paragraphs: ['x'.repeat(1_501), ...others] }, { paragraphs: [`${first}\0`, ...others] }, { style: 'ats' }, { language: 'de' }, { state: 'sent' }, { reviewed: true }, { readAt: undefined }, { readAt: 0 },
    ]
    for (const change of changes) expect((await save(change)).status).toBe(400)
    expect((await save({}, NOBODY)).status).toBe(404)
  })

  it('exports a letter that is ready only, on the day, and tells it in the trail once', async () => {
    const refused = await call<{ data?: { issues: string[] } }>('export', { params })
    expect(refused.status).toBe(409)
    await save({ paragraphs: ['Chez [entreprise].', '', 'Motivation.', ''] })
    expect((await call('export', { params })).status).toBe(409)
    await area.test.database.update(letters).set({ draftedByModel: true }).where(eq(letters.id, LETTER))
    await save()
    expect((await call('export', { params })).status).toBe(409)
    await area.test.database.update(letters).set({ reviewed: true }).where(eq(letters.id, LETTER))
    const { status, body } = await call('export', { params })
    expect(status).toBe(200)
    expect(body.state).toBe('exported')
    expect(body.placeAndDate).toMatch(/^Nantes, le \d{1,2}(er)? \S+ \d{4}$/)
    await call('export', { params })
    expect(await area.test.database.$count(applicationEvents, and(eq(applicationEvents.letterId, LETTER), eq(applicationEvents.type, 'letter-exported')))).toBe(1)
    expect((await call('export', { params: { id: NOBODY } })).status).toBe(404)
  })

  it('makes a letter a draft again when its text changes, whatever became of it', async () => {
    expect((await call('markSent', { params, body: { sentAt: '2026-12-20T00:00:00.000Z' } })).status).toBe(409)
    await save()
    await call('export', { params })
    for (const sentAt of ['2126-12-20T00:00:00.000Z', '0001-01-01T00:00:00.000Z', '-200000-01-01T00:00:00Z', 'December 17, 2026', null, 0]) expect((await call('markSent', { params, body: { sentAt } })).status).toBe(400)
    expect((await call('markSent', { params, body: { sentAt: '2026-12-20T00:00:00.000Z' } })).body).toMatchObject({ state: 'sent', sentAt: '2026-12-20T00:00:00.000Z' })
    // Printed again, it stays sent.
    expect((await call('export', { params })).body.state).toBe('sent')
    expect((await save()).body).toMatchObject({ state: 'draft', placeAndDate: '', exportedAt: null, sentAt: null })
  })

  it('refuses a text typed over an older letter', async () => {
    const { updatedAt } = await open(LETTER)
    expect((await save()).status).toBe(200)
    expect((await save({ readAt: updatedAt, closing: 'Vieux.' })).status).toBe(409)
    expect((await open(LETTER)).closing).toBe(DRAFT.closing)
  })

  it('follows the main person of its application until it leaves', async () => {
    const { removePerson, setPerson } = await import('../../server/repositories/applicationPeople')
    /**
     * Reads the letter as it is stored.
     * @returns Its row.
     */
    const readContact = async () => (await area.test.database.select().from(letters).where(eq(letters.id, LETTER)))[0]!
    const { updatedAt } = await readContact()
    await setPerson(applicationId(1), contactId(2), true)
    expect(await readContact()).toMatchObject({ contactId: contactId(2), updatedAt })
    await removePerson(applicationId(1), contactId(2))
    expect(await readContact()).toMatchObject({ contactId: null, updatedAt })
    await setPerson(applicationId(1), contactId(1), true)
    await save()
    await call('export', { params })
    await setPerson(applicationId(1), contactId(2), true)
    expect(await readContact()).toMatchObject({ contactId: contactId(1), state: 'exported' })
  })
})

describe('a person who is deleted', () => {
  it('takes their letter along, and leaves no name in the others', async () => {
    const other = boardLetters[1]!.id!
    await area.test.database.update(letters).set({ paragraphs: ['Vu avec Camille  MARTIN.', '', 'Camille Martinez', ''], closing: 'Merci à Camille Martin' }).where(eq(letters.id, other))
    const before = await open(other)
    const { deleteContact } = await import('../../server/repositories/contacts')
    expect(await deleteContact(contactId(1))).toBe(true)
    expect((await call('open', { params: { id: LETTER } })).status).toBe(404)
    const after = await open(other)
    // A change, so that an editor left open cannot save the name back.
    expect(after.updatedAt).not.toBe(before.updatedAt)
    expect(after).toEqual({ ...before, updatedAt: after.updatedAt, paragraphs: ['Vu avec ….', '', 'Camille Martinez', ''], closing: 'Merci à …' })
  })

  it('can be deleted while a letter to them is written', async () => {
    const { deleteContact } = await import('../../server/repositories/contacts')
    const [answer, isDeleted] = await Promise.all([call('create', { body: { applicationId: FREE } }), deleteContact(contactId(2))])
    expect(answer.status).toBe(200)
    expect(isDeleted).toBe(true)
    expect(await area.test.database.$count(letters, eq(letters.contactId, contactId(2)))).toBe(0)
  })
})

describe('the base paragraphs', () => {
  const NEW = { language: 'fr', part: 'opening', label: 'Recommandation', text: 'On m’a parlé de [entreprise].', isDefault: true }

  /**
   * Counts the default paragraphs of a part.
   * @param part The part.
   * @returns How many there are in French.
   */
  const countDefaults = (part: 'opening' | 'motivation') => area.test.database.$count(letterBlocks, and(eq(letterBlocks.language, 'fr'), eq(letterBlocks.part, part), eq(letterBlocks.isDefault, true)))

  it('come in French first, in the order of the letter, the default first', async () => {
    const { body } = await call<LetterBlock[]>('blocks')
    expect(body.map(({ language, part, isDefault }) => `${language} ${part}${isDefault ? ' *' : ''}`)).toEqual([
      'fr opening *', 'fr opening', 'fr path *', 'fr path', 'fr closing *', 'en opening *', 'en path *', 'en closing *',
    ])
  })

  it('have one default for each part, the last chosen', async () => {
    const { body: { id } } = await call<{ id: string }>('addBlock', { body: NEW })
    expect((await call<LetterBlock[]>('blocks')).body[0]).toEqual({ id, ...NEW })
    expect(await countDefaults('opening')).toBe(1)
    const other = (await call<LetterBlock[]>('blocks')).body.find(({ label }) => label === 'Candidature spontanée')!
    expect((await call('saveBlock', { params: { id: other.id }, body: { isDefault: true } })).status).toBe(200)
    expect(await countDefaults('opening')).toBe(1)
    // A default that changes part takes the place of the default there.
    await call('saveBlock', { params: { id: other.id }, body: { part: 'motivation' } })
    expect(await countDefaults('opening')).toBe(0)
    expect(await countDefaults('motivation')).toBe(1)
  })

  it('leave the letters already written as they are', async () => {
    const before = await open(LETTER)
    for (const { id } of (await call<LetterBlock[]>('blocks')).body) expect((await call('removeBlock', { params: { id } })).status).toBe(200)
    expect(await open(LETTER)).toEqual(before)
    // Without any, a letter still has its greeting and its closing.
    expect(await open((await call<{ id: string }>('create', { body: { applicationId: FREE } })).body.id)).toMatchObject({ greeting: 'Madame, Monsieur,', paragraphs: ['', '', '', ''] })
  })

  it('refuse what is empty, too long or unknown', async () => {
    for (const change of [{ text: '  ' }, { label: '' }, { text: 'x'.repeat(1_501) }, { part: 'signature' }, { language: 'de' }, { id: NOBODY }]) {
      expect((await call('addBlock', { body: { ...NEW, ...change } })).status).toBe(400)
    }
    expect((await call('saveBlock', { params: { id: NOBODY }, body: { label: 'Autre' } })).status).toBe(404)
    expect((await call('removeBlock', { params: { id: NOBODY } })).status).toBe(404)
  })
})
