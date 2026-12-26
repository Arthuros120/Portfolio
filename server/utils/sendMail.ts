import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { createTransport } from 'nodemailer'
import { useRuntimeConfig } from 'nuxt/server'
import { z } from 'zod'

/** An address with its name. */
export interface Mailbox { name: string, address: string }

/** An e-mail given to the transport. */
export interface OutgoingMail {
  from: Mailbox
  to: Mailbox
  replyTo: string
  subject: string
  /** Absent from the alerts, which are plain text. */
  html?: string
  text: string
  headers: Record<string, string>
  attachments: { fileName: string, type: string, bytes: Uint8Array }[]
}

/** Thrown when it is certain that the e-mail did not leave. After any other error, nobody knows. */
export class MailNotSent extends Error {}

/** How long each step of the exchange with the mail server may take, in milliseconds. */
const STEP_LENGTH = 15_000

/** How long the whole exchange may take: well under `SENDING_LENGTH`, after which he may say himself how it ended. */
const EXCHANGE_LENGTH = 60_000

/** The port of Mailpit, the mail server of development and tests, which reads no password and encrypts nothing. */
const MAILPIT_PORT = 1025

/** What would start another line, so another header, in a mail. */
// eslint-disable-next-line no-control-regex
export const CONTROL = /[\u0000-\u001F\u007F\u2028\u2029]/

/**
 * Tells whether an e-mail can be sent, or caught, from this server.
 * @returns False while no mailbox is set.
 */
export function isMailReady(): boolean {
  const { from, folder, host, password } = useRuntimeConfig().mail
  return !!from && (!!folder || (!!host && !!password))
}

/**
 * Refuses an e-mail whose headers could hold more than they say: the last check, whoever calls.
 * @param message The e-mail.
 */
function requireSafeHeaders(message: OutgoingMail): void {
  const { from, to, replyTo, subject, headers, attachments } = message
  if (![from.address, to.address, replyTo].every(address => z.email().safeParse(address).success)) throw new MailNotSent('An address is not valid')
  const texts = [from.name, to.name, subject, ...Object.entries(headers).flat(), ...attachments.flatMap(({ fileName, type }) => [fileName, type])]
  if (texts.some(text => CONTROL.test(text))) throw new MailNotSent('A header holds a line break')
}

/**
 * Writes an e-mail in a folder, for the tests.
 * @param folder The folder.
 * @param message The e-mail.
 * @returns Its id.
 */
async function catchMail(folder: string, message: OutgoingMail): Promise<string> {
  const id = randomUUID()
  const attachments = message.attachments.map(({ fileName, type, bytes }) => ({ fileName, type, size: bytes.length }))
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, `${id}.json`), JSON.stringify({ ...message, attachments }, null, 2))
  return id
}

/**
 * Gives an e-mail to the mail server of the mailbox, over a connection encrypted from its first byte and whose
 * certificate is checked: only Mailpit, on this very machine, does without.
 * @param message The e-mail.
 * @returns The id under which it left; it throws `MailNotSent` when the server never took it.
 */
async function deliverMail(message: OutgoingMail): Promise<string> {
  const { from, host, port, password } = useRuntimeConfig().mail
  // A real mailbox left in the environment of this machine would otherwise win over the values of development.
  if (import.meta.dev && host !== 'localhost') throw new MailNotSent('No e-mail leaves from development')
  const isMailpit = host === 'localhost' && Number(port) === MAILPIT_PORT
  const transport = createTransport({
    host, port: Number(port), secure: !isMailpit, auth: { user: from, pass: password }, tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: STEP_LENGTH, greetingTimeout: STEP_LENGTH, socketTimeout: STEP_LENGTH, disableFileAccess: true, disableUrlAccess: true,
  })
  let isLeaving = false
  // nodemailer opens the message once the server has accepted the credentials: before that, nothing can have left.
  transport.use('stream', (mail, done) => {
    mail.message.transform(() => {
      isLeaving = true
      return new PassThrough()
    })
    done()
  })
  const { attachments, replyTo, ...rest } = message
  try {
    const { messageId } = await transport.sendMail({
      ...rest,
      replyTo: { name: '', address: replyTo },
      attachments: attachments.map(({ fileName, type, bytes }) => ({ filename: fileName, contentType: type, content: Buffer.from(bytes) })),
      // It cuts the connection too: an exchange given up on but still open could deliver an e-mail said not to have left.
      signal: AbortSignal.timeout(EXCHANGE_LENGTH),
    })
    return messageId
  }
  catch (error) {
    // The words of the server can hold the address of the person: only its code is kept (Spec 21, “Personal data”).
    const { code, responseCode } = error as { code?: string, responseCode?: number }
    const reason = ['Mail server', code, responseCode].filter(Boolean).join(' ')
    // An answer with a code is a refusal, even after the message: the server did not take it.
    throw !isLeaving || responseCode ? new MailNotSent(reason) : new Error(reason)
  }
  finally {
    transport.close()
  }
}

/**
 * Gives an e-mail to the transport: the mailbox of Spec 22, or a folder in the tests, where nothing leaves.
 * @param message The e-mail.
 * @returns Its id.
 */
export async function sendMail(message: OutgoingMail): Promise<{ id: string }> {
  if (!isMailReady()) throw new MailNotSent('No mailbox is set')
  requireSafeHeaders(message)
  const { folder } = useRuntimeConfig().mail
  return { id: folder ? await catchMail(folder, message) : await deliverMail(message) }
}
