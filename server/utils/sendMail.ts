import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { useRuntimeConfig } from 'nuxt/server'

/** An address with its name. */
export interface Mailbox { name: string, address: string }

/** An e-mail given to the transport. */
export interface OutgoingMail {
  from: Mailbox
  to: Mailbox
  replyTo: string
  subject: string
  html: string
  text: string
  headers: Record<string, string>
  attachments: { fileName: string, type: string, bytes: Uint8Array }[]
}

/** Thrown when it is certain that the e-mail did not leave. After any other error, nobody knows. */
export class MailNotSent extends Error {}

/**
 * Tells whether an e-mail can be sent, or caught, from this server.
 * @returns False while no mailbox is set.
 */
export function isMailReady(): boolean {
  const { from, folder } = useRuntimeConfig().mail
  return !!from && !!folder
}

/**
 * Gives an e-mail to the transport. For now there is one alone, for development and tests: the e-mail is written in a
 * folder and never leaves. The mailbox of Spec 22 comes with issue 248, behind this same function.
 * @param message The e-mail.
 * @returns Its id.
 */
export async function sendMail(message: OutgoingMail): Promise<{ id: string }> {
  if (!isMailReady()) throw new MailNotSent('No mailbox is set')
  const { folder } = useRuntimeConfig().mail
  const id = randomUUID()
  const attachments = message.attachments.map(({ fileName, type, bytes }) => ({ fileName, type, size: bytes.length }))
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, `${id}.json`), JSON.stringify({ ...message, attachments }, null, 2))
  return { id }
}
