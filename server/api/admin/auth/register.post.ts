import { createError } from 'nuxt/server'
import { z } from 'zod'
import { PASSKEY_LABEL_LENGTH } from '../../../../shared/admin/security'
import { insertPasskey, savedCredentials } from '../../../repositories/passkeys'
import { relyingParty } from '../../../utils/areaRequest'
import { sendAlert } from '../../../utils/alerts'
import { writeAudit } from '../../../utils/audit'
import { storeChallenge, takeChallenge } from '../../../utils/challenge'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { requireFreshSession } from '../../../utils/session'
import { requireSetupToken } from '../../../utils/setupToken'

/** What both requests carry: the passkey's label, and the setup token when nobody is signed in. */
const common = {
  // The module calls it `user.userName`; here it is the label Arthur types for the passkey.
  user: z.strictObject({ userName: z.string().trim().min(1).max(PASSKEY_LABEL_LENGTH) }),
  setupToken: z.string().max(200).optional(),
}

/** The two requests of a registration: ask for a challenge, then send the new passkey, which SimpleWebAuthn reads. */
const registerBody = z.discriminatedUnion('verify', [
  z.strictObject({ ...common, verify: z.literal(false) }),
  z.strictObject({ ...common, verify: z.literal(true), attemptId: z.string().max(100), response: z.looseObject({ id: z.string().max(2000) }) }),
])

const ceremony = defineWebAuthnRegisterEventHandler({
  storeChallenge,
  getChallenge: takeChallenge,
  getOptions: () => ({
    ...relyingParty(),
    // The account's name on the device; the only account of the area.
    userName: 'Arthur Hamelin',
    userDisplayName: 'Arthur Hamelin',
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  }),
  excludeCredentials: savedCredentials,
  onSuccess: async (event, { user, credential, registrationInfo }) => {
    // The module asks for the user's verification but does not check that it took place.
    if (!registrationInfo.userVerified) throw createError({ status: 400, message: 'User not verified' })
    const setupHash = event.context.setupHash as string | undefined
    const isSaved = await insertPasskey({
      credentialId: credential.id,
      publicKey: credential.publicKey,
      counter: credential.counter,
      backedUp: credential.backedUp,
      deviceType: registrationInfo.credentialDeviceType,
      transports: credential.transports ?? [],
      label: user.userName.trim(),
    }, setupHash)
    if (!isSaved) throw createError({ status: 400, message: 'Token already used' })
    if (setupHash) await writeAudit(event, 'setup.used')
    await writeAudit(event, 'passkey.added', user.userName.trim())
    await sendAlert(event, 'passkey-added', user.userName.trim())
  },
  onError: async (event) => {
    await writeAudit(event, 'passkey.added', undefined, 'refused')
    throw createError({ status: 400, message: 'Registration refused' })
  },
})

// Registration of a passkey: the first one with the setup token (Spec 21, flow 1), the others from the security screen
// after a fresh sign-in (flow 6). Both requests are checked: the second one is what saves the passkey.
export default defineAdminHandler({ body: registerBody, open: true }, async (event, { body: { verify, setupToken } }) => {
  if (setupToken === undefined) await requireFreshSession(event)
  else event.context.setupHash = await requireSetupToken(event, setupToken)
  const answer = await ceremony(event)
  return verify ? { verified: true } : answer
})
