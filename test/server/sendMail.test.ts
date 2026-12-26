import { getCACertificates, setDefaultCACertificates } from 'node:tls'
import { setTimeout as wait } from 'node:timers/promises'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { isMailReady, MailNotSent, sendMail } from '../../server/utils/sendMail'
import type { OutgoingMail } from '../../server/utils/sendMail'
import { startMailServer } from './mailServer'
import type { MailServer } from './mailServer'
import { runtimeConfig } from './runtimeConfig'

// The transport of the e-mails (Spec 22, issue 248), against a mail server of this machine: nothing leaves it.

const message: OutgoingMail = {
  from: { name: 'Arthur Hamelin', address: 'bonjour@site.example' },
  to: { name: 'Camille Test', address: 'camille@entreprise-a.example' },
  replyTo: 'contact@site.example',
  subject: 'Candidature',
  html: '<p>Bonjour</p>', text: 'Bonjour',
  headers: { 'List-Unsubscribe': '<https://site.example/opposition/token>' },
  attachments: [{ fileName: 'cv.pdf', type: 'application/pdf', bytes: new TextEncoder().encode('a CV') }],
}
const authorities = getCACertificates('default')

let server: MailServer
beforeAll(async () => {
  server = await startMailServer()
})
afterAll(() => {
  server.stop()
  setDefaultCACertificates(authorities)
})
beforeEach(() => {
  server.lines.length = 0
  server.answers = {}
  server.delay = 0
  runtimeConfig.mail = { from: 'bonjour@site.example', folder: '', host: 'localhost', port: server.port, password: 'a-password-of-the-tests' }
  setDefaultCACertificates([...authorities, server.certificate])
})

/**
 * Sends an e-mail that must not be accepted.
 * @param change What differs from the usual one.
 * @returns The error.
 */
const failure = (change: Partial<OutgoingMail> = {}): Promise<Error> => sendMail({ ...message, ...change }).then(() => expect.fail('It was accepted'), (error: Error) => error)

describe('the mailbox', () => {
  it('sends under its own address, with the answers going to the contact address', async () => {
    const { id } = await sendMail(message)
    expect(id).toMatch(/^<.+@site\.example>$/)
    expect(server.lines).toEqual(expect.arrayContaining([
      'From: Arthur Hamelin <bonjour@site.example>', 'To: Camille Test <camille@entreprise-a.example>', 'Reply-To: contact@site.example',
      'Subject: Candidature', 'List-Unsubscribe: <https://site.example/opposition/token>', Buffer.from('a CV').toString('base64'),
    ]))
    expect(server.lines.filter(line => /^(?:MAIL|RCPT)/.test(line)).map(line => line.split(' ').slice(0, 2).join(' '))).toEqual(['MAIL FROM:<bonjour@site.example>', 'RCPT TO:<camille@entreprise-a.example>'])
  })

  it('is ready only with its server and its password', () => {
    expect(isMailReady()).toBe(true)
    runtimeConfig.mail.password = ''
    expect(isMailReady()).toBe(false)
  })

  it('says nothing to a server whose certificate it cannot check', async () => {
    setDefaultCACertificates(authorities)
    expect(await failure()).toBeInstanceOf(MailNotSent)
    expect(server.lines).toEqual([])
  })
})

describe('an e-mail that did not leave', () => {
  it.each([
    ['the password is refused', { AUTH: '535 no' }, 'Mail server EAUTH 535'],
    ['the address is refused', { RCPT: '550 camille@entreprise-a.example unknown' }, 'Mail server EENVELOPE 550'],
    ['the message is refused', { end: '554 spam' }, 'Mail server EMESSAGE 554'],
    ['the connection is cut before the message', { AUTH: '' }, 'Mail server ECONNECTION'],
  ])('is known as such when %s, without the words of the server', async (_case, answers, reason) => {
    server.answers = answers
    const error = await failure()
    expect(error).toBeInstanceOf(MailNotSent)
    expect(error.message).toBe(reason)
  })

  it('is given up on when the server is too slow, and does not leave afterwards', async () => {
    server.delay = 60
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.timeout(100))
    expect(await failure()).toBeInstanceOf(MailNotSent)
    timeout.mockRestore()
    await wait(500)
    expect(server.lines.filter(line => /^(?:MAIL|RCPT|DATA)/.test(line))).toEqual([])
  })

  it('is in doubt when the answer to the message is lost', async () => {
    server.answers = { end: '' }
    expect(await failure()).not.toBeInstanceOf(MailNotSent)
  })
})

describe('the headers', () => {
  it.each<[string, Partial<OutgoingMail>]>([
    ['a line break in the subject', { subject: 'Hello\r\nBcc: other@site.example' }],
    ['a line break in a name', { to: { ...message.to, name: 'Camille\nBcc: other@site.example' } }],
    ['a line break in a header', { headers: { 'List-Unsubscribe': 'a\r\nBcc: other@site.example' } }],
    ['two addresses in one field', { to: { name: '', address: 'a@site.example, b@site.example' } }],
    ['an address that is not one', { replyTo: 'nobody' }],
  ])('refuse %s', async (_case, change) => {
    expect(await failure(change)).toBeInstanceOf(MailNotSent)
    expect(server.lines).toEqual([])
  })
})
