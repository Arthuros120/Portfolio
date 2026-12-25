import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto'
import type { KeyObject } from 'node:crypto'
import { isoCBOR } from '@simplewebauthn/server/helpers'

/** What a test may change in an answer. */
export interface AnswerOptions {
  /** The origin the browser reports. */
  origin?: string
  /** The signature counter. */
  counter?: number
  /** Whether the user was verified (Touch ID, PIN). */
  isVerified?: boolean
}

/** A passkey device made of code: it answers the challenges of the site as Touch ID would, or wrongly on purpose. */
export class Authenticator {
  /** The credential's id. */
  readonly id = randomBytes(16)
  private readonly privateKey: KeyObject
  private readonly publicKey: KeyObject

  /**
   * Makes a device with one new key.
   * @param rpID The domain the key is bound to.
   * @param origin The origin the browser reports.
   */
  constructor(private readonly rpID = 'site.example', private readonly origin = 'https://site.example') {
    ({ privateKey: this.privateKey, publicKey: this.publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' }))
  }

  /**
   * Answers a registration.
   * @param challenge The challenge of the site.
   * @param options What differs from a normal answer.
   * @returns The answer, as the browser sends it.
   */
  register(challenge: string, options: AnswerOptions = {}) {
    const { x, y } = this.publicKey.export({ format: 'jwk' })
    // The key in COSE: elliptic curve (1: 2), ES256 (3: -7), P-256 (-1: 1), then its two coordinates.
    const key = new Map<number, number | Uint8Array>([[1, 2], [3, -7], [-1, 1], [-2, new Uint8Array(Buffer.from(x!, 'base64url'))], [-3, new Uint8Array(Buffer.from(y!, 'base64url'))]])
    const length = Buffer.alloc(2)
    length.writeUInt16BE(this.id.length)
    const authData = Buffer.concat([this.authenticatorData(options, 0x40), Buffer.alloc(16), length, this.id, isoCBOR.encode(key)])
    const attestation = new Map<string, unknown>([['fmt', 'none'], ['attStmt', new Map()], ['authData', new Uint8Array(authData)]])
    return this.answer({
      clientDataJSON: this.clientData('webauthn.create', challenge, options).toString('base64url'),
      attestationObject: Buffer.from(isoCBOR.encode(attestation as never)).toString('base64url'),
      transports: ['internal'],
    })
  }

  /**
   * Answers a sign-in.
   * @param challenge The challenge of the site.
   * @param options What differs from a normal answer.
   * @returns The answer, as the browser sends it.
   */
  authenticate(challenge: string, options: AnswerOptions = {}) {
    const clientData = this.clientData('webauthn.get', challenge, options)
    const authData = this.authenticatorData(options)
    const signature = sign('sha256', Buffer.concat([authData, createHash('sha256').update(clientData).digest()]), this.privateKey)
    return this.answer({
      clientDataJSON: clientData.toString('base64url'),
      authenticatorData: authData.toString('base64url'),
      signature: signature.toString('base64url'),
    })
  }

  /**
   * Wraps an answer.
   * @param response Its own part.
   * @returns The whole answer.
   */
  private answer(response: Record<string, unknown>) {
    const id = this.id.toString('base64url')
    return { id, rawId: id, type: 'public-key', clientExtensionResults: {}, response }
  }

  /**
   * What the browser signs with the key.
   * @param type Registration or sign-in.
   * @param challenge The challenge of the site.
   * @param options The origin, when it differs.
   * @returns The JSON, in bytes.
   */
  private clientData(type: string, challenge: string, options: AnswerOptions): Buffer {
    return Buffer.from(JSON.stringify({ type, challenge, origin: options.origin ?? this.origin, crossOrigin: false }))
  }

  /**
   * The start of the authenticator's data: domain, flags and counter.
   * @param options The counter and the user's verification.
   * @param extraFlags Flags to add.
   * @returns The bytes.
   */
  private authenticatorData(options: AnswerOptions, extraFlags = 0): Buffer {
    const { counter = 0, isVerified = true } = options
    const count = Buffer.alloc(4)
    count.writeUInt32BE(counter)
    // User present (1), verified (4), passkey that can be synced (8) and is (16).
    const flags = Buffer.from([0x01 | (isVerified ? 0x04 : 0) | 0x18 | extraFlags])
    return Buffer.concat([createHash('sha256').update(this.rpID).digest(), flags, count])
  }
}
