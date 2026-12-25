import { createError, defineEventHandler, readValidatedBody } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { z } from 'zod'
import type { AuditAction } from '../../shared/admin/vocabulary'
import { notePasskeyUse, passkeyByCredential } from '../repositories/passkeys'
import type { Passkey } from '../repositories/passkeys'
import { relyingParty, requireAreaRequest } from './areaRequest'
import { writeAudit } from './audit'
import { storeChallenge, takeChallenge } from './challenge'

/** The two requests of a check: ask for a challenge, then send its answer. The answer itself is read by SimpleWebAuthn. */
const checkBody = z.discriminatedUnion('verify', [
  z.strictObject({ verify: z.literal(false) }),
  z.strictObject({ verify: z.literal(true), attemptId: z.string().max(100), response: z.looseObject({ id: z.string().max(2000) }) }),
])

/**
 * Finds the passkey that signed an answer.
 * @param _event The request.
 * @param credentialId The id the browser gives.
 * @returns The passkey, as the module reads it.
 */
async function findPasskey(_event: RequestEvent, credentialId: string) {
  const passkey = await passkeyByCredential(credentialId)
  if (!passkey) throw createError({ status: 401, message: 'Unknown passkey' })
  // The counter is given as zero because SimpleWebAuthn compares it before it checks the signature: anybody could then
  // raise the alert of a cloned passkey. `useCounter` compares it, once the signature is known to be good.
  return { id: passkey.credentialId, publicKey: passkey.publicKey, counter: 0, backedUp: passkey.backedUp, passkey }
}

/**
 * Notes the use of a passkey, and refuses it when its counter went backwards: a copy of the key is then in use somewhere.
 * @param event The request.
 * @param passkey The passkey.
 * @param counter The counter of the answer.
 */
async function useCounter(event: RequestEvent, passkey: Passkey, counter: number): Promise<void> {
  if (await notePasskeyUse(passkey.id, counter)) return
  console.warn('[admin] a passkey counter went backwards: sign-in refused')
  await writeAudit(event, 'passkey.counter-went-back', passkey.label, 'refused')
  throw createError({ status: 401, message: 'Counter went backwards' })
}

/**
 * Makes the handler of a passkey check (Spec 21, flows 2 and 4): the sign-in and the fresh sign-in differ only by what
 * follows it.
 * @param action What the audit log records.
 * @param onChecked What to do once the passkey is checked.
 * @param before What the request must satisfy first.
 * @returns The handler of both requests of the check.
 */
export function definePasskeyCheck(action: AuditAction, onChecked: (event: RequestEvent, passkey: Passkey) => Promise<void>, before?: (event: RequestEvent) => Promise<unknown>) {
  const ceremony = defineWebAuthnAuthenticateEventHandler({
    storeChallenge,
    getChallenge: takeChallenge,
    getOptions: () => ({ rpID: relyingParty().rpID, userVerification: 'required' }),
    getCredential: findPasskey,
    onSuccess: async (event, { credential, authenticationInfo }) => {
      // The module asks for the user's verification but does not check that it took place.
      if (!authenticationInfo.userVerified) throw createError({ status: 401, message: 'User not verified' })
      await useCounter(event, credential.passkey, authenticationInfo.newCounter)
      await onChecked(event, credential.passkey)
      await writeAudit(event, action, credential.passkey.label)
    },
    onError: async (event) => {
      await writeAudit(event, action, undefined, 'refused')
      // One answer for every reason (Spec 21, “Sign-in”).
      throw createError({ status: 401, message: 'Sign-in refused' })
    },
  })
  return defineEventHandler(async (event) => {
    requireAreaRequest(event)
    await before?.(event)
    const { verify } = await readValidatedBody(event, checkBody.parse)
    const answer = await ceremony(event)
    return verify ? { verified: true } : answer
  })
}
