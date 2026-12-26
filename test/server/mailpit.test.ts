import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderMail } from '../../server/utils/renderMail'
import { sendMail } from '../../server/utils/sendMail'
import { LANGUAGES } from '../../shared/admin/vocabulary'
import { boardContent, mailFixtures } from '../fixtures/mails'
import siteContent from './mailContent'
import './mailRenderer'
import { runtimeConfig } from './runtimeConfig'

// The e-mails of Spec 22 given by the real transport to a Mailpit (compose.yaml), then read again through its API. Its HTML
// check compares what each one uses with what the mail apps know (data of caniemail.com). Nothing leaves this machine.

const API = 'http://localhost:8025/api/v1'

/** The mail apps the e-mails must hold in (Spec 22). */
const APPS = /^(?:gmail|outlook|apple-mail)$/

/** What at least one of these apps does not know, and why the e-mail holds without it. Anything else fails the test. */
const REFINEMENTS: Record<string, string> = {
  'html-picture': 'the <img> inside shows: the day image, in the width of a computer',
  'html-srcset': 'the same',
  'html-style': 'every style the e-mail needs is inline; the blocks hold the night, the phones and the typeface',
  'html-body': 'a <div> inside carries the background and the language as well',
  'css-at-media': 'the e-mail stays in its day colours, in the layout of a computer',
  'css-at-supports': 'the band shrinks with the screen instead of losing its sides',
  'css-max-width': 'the width attribute of the tables holds',
  'css-overflow': 'the corners of the card are square',
  'css-border-radius': 'the same',
  'css-opacity': 'only hides the preheader, which display:none and mso-hide hide too',
  'css-max-height': 'the same',
  'css-display-none': 'the preheader is then hidden by its height and its opacity',
}

/** What the API says of a message. */
interface Received { From: { Address: string }, To: { Address: string }[], ReplyTo: { Address: string }[], Subject: string, HTML: string, Text: string, ListUnsubscribe: { Header: string }, Attachments: { FileName: string, ContentType: string }[] }

/** What the HTML check says of a feature. */
interface Warning { Slug: string, Results: { Family: string, Name: string, Support: 'yes' | 'no' | 'partial' }[] }

/**
 * Reads an answer of the API.
 * @param path The path.
 * @returns The answer.
 */
const read = async <Answer>(path: string): Promise<Answer> => (await fetch(`${API}/${path}`)).json() as Promise<Answer>

beforeEach(() => {
  // Mailpit takes any password: one drawn here reads as a secret to nobody.
  runtimeConfig.mail = { from: 'bonjour@site.example', folder: '', host: 'localhost', port: 1025, password: randomUUID() }
})

describe.each(Object.entries(mailFixtures))('the e-mail of the board %s', (_board, { template, data }) => {
  it.each(LANGUAGES)('arrives whole in %s, and holds in every mail app', async (language) => {
    const { subject, html, text } = await renderMail(template, { ...data, language }, boardContent(siteContent))
    const { id } = await sendMail({
      from: { name: 'Arthur Hamelin', address: 'bonjour@site.example' }, to: { name: 'Camille Martin', address: 'camille.martin@entreprise-a.example' }, replyTo: 'contact@site.example',
      subject, html, text, headers: { 'List-Unsubscribe': '<https://site.example/opposition/made-up>' }, attachments: [{ fileName: 'cv.pdf', type: 'application/pdf', bytes: new TextEncoder().encode('a CV') }],
    })
    const { messages } = await read<{ messages: { ID: string }[] }>(`search?query=${encodeURIComponent(`message-id:${id.slice(1, -1)}`)}`)
    expect(messages).toHaveLength(1)

    const received = await read<Received>(`message/${messages[0]!.ID}`)
    expect(received).toMatchObject({
      From: { Address: 'bonjour@site.example' }, To: [{ Address: 'camille.martin@entreprise-a.example' }], ReplyTo: [{ Address: 'contact@site.example' }],
      Subject: subject, ListUnsubscribe: { Header: '<https://site.example/opposition/made-up>' }, Attachments: [{ FileName: 'cv.pdf', ContentType: 'application/pdf' }],
    })
    expect(received.HTML.replaceAll('\r\n', '\n').trim()).toBe(html.trim())
    expect(received.Text.replaceAll('\r\n', '\n').trim()).toBe(text.trim())

    const { Warnings } = await read<{ Warnings: Warning[] }>(`message/${messages[0]!.ID}/html-check`)
    const unknown = Warnings.flatMap(({ Slug, Results }) => Results.filter(({ Family, Support }) => APPS.test(Family) && Support === 'no').map(({ Name }) => `${Slug}: ${Name}`))
    expect(unknown.length).toBeGreaterThan(0)
    expect(unknown.filter(line => !(line.split(':')[0]! in REFINEMENTS))).toEqual([])
    expect(unknown.filter(line => line.includes('Apple Mail'))).toEqual([])
  })
})
