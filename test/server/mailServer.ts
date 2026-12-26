import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:tls'

/** A mail server of the tests. */
export interface MailServer {
  /** Its port on this machine. */
  port: number
  /** Its certificate, which nobody trusts unless told to. */
  certificate: string
  /** What the client sent, line by line. */
  lines: string[]
  /** Its answers that differ from those of a server that accepts everything; an empty one cuts the connection. */
  answers: Partial<Record<'AUTH' | 'RCPT' | 'end', string>>
  /** How long it takes to answer, in milliseconds. */
  delay: number
  /** Stops it. */
  stop: () => void
}

/**
 * Makes a certificate for `localhost`, drawn at each run so that no key is kept in the repository.
 * @returns The key and the certificate.
 */
function makeCertificate(): { key: string, cert: string } {
  const folder = mkdtempSync(join(tmpdir(), 'certificate-'))
  const [keyFile, certFile] = [join(folder, 'key.pem'), join(folder, 'cert.pem')]
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost', '-keyout', keyFile, '-out', certFile], { stdio: 'ignore' })
    return { key: readFileSync(keyFile, 'utf8'), cert: readFileSync(certFile, 'utf8') }
  }
  finally {
    rmSync(folder, { recursive: true })
  }
}

/** The answers of a server that accepts everything, by command. */
const ACCEPTED: Record<string, string> = { EHLO: '250-localhost\r\n250 AUTH PLAIN', AUTH: '235 ok', MAIL: '250 ok', RCPT: '250 ok', DATA: '354 go on', QUIT: '221 bye' }

/**
 * Starts a mail server that speaks just enough SMTP for one message.
 * @returns The server.
 */
export async function startMailServer(): Promise<MailServer> {
  const { key, cert } = makeCertificate()
  const state: Pick<MailServer, 'lines' | 'answers' | 'delay'> = { lines: [], answers: {}, delay: 0 }
  const server = createServer({ key, cert }, (socket) => {
    let isMessage = false
    let rest = ''
    socket.on('error', () => {})
    socket.write('220 localhost\r\n')
    socket.on('data', (chunk) => {
      const received = (rest + chunk.toString()).split('\r\n')
      rest = received.pop()!
      for (const line of received) {
        state.lines.push(line)
        if (isMessage && line !== '.') continue
        const command = isMessage ? 'end' : line.split(' ')[0]!
        isMessage = command === 'DATA'
        const answer = state.answers[command as keyof MailServer['answers']] ?? ACCEPTED[command] ?? '250 ok'
        if (!answer) return socket.destroy()
        setTimeout(() => socket.writable && socket.write(`${answer}\r\n`), state.delay)
      }
    })
  })
  // The handshake of a client that refuses the certificate.
  server.on('tlsClientError', () => {})
  await new Promise<void>(resolve => server.listen(0, 'localhost', resolve))
  return Object.assign(state, { port: (server.address() as AddressInfo).port, certificate: cert, stop: () => void server.close() })
}
