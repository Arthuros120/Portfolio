import { createError } from 'nuxt/server'
import { z } from 'zod'
import { KEY_ALPHABET, KEY_LENGTH, PASSWORD_MIN_LENGTH } from '../../../../shared/admin/passwordSignIn'
import { replacePasswordSignIn } from '../../../repositories/passwordSignIn'
import { sendAlert } from '../../../utils/alerts'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { matchingStep } from '../../../utils/oneTimeCode'
import { passwordAnswer, sealPassword } from '../../../utils/passwordSignIn'
import { requireFreshSession } from '../../../utils/session'
import { requireSetupToken } from '../../../utils/setupToken'

const registerBody = passwordAnswer.extend({
  password: passwordAnswer.shape.password.min(PASSWORD_MIN_LENGTH),
  key: z.string().regex(new RegExp(`^[${KEY_ALPHABET}]{${KEY_LENGTH}}$`)),
  setupToken: z.string().max(200).optional(),
})

// Setup of the password and its codes, or their change (Spec 21, flow 8): like a passkey, with the setup token or after a
// fresh sign-in. The first code proves that the key reached the app: without it he could lock himself out.
export default defineAdminHandler({ body: registerBody, open: true }, async (event, { body }) => {
  const setupHash = body.setupToken === undefined ? undefined : await requireSetupToken(event, body.setupToken)
  const sessionId = setupHash ? undefined : (await requireFreshSession(event)).id
  if (matchingStep(body.key, body.code) === null) throw createError({ status: 400, message: 'Wrong code' })
  const isSaved = await replacePasswordSignIn(await sealPassword(body.password, body.key), { setupHash, sessionId })
  if (!isSaved) throw createError({ status: 400, message: 'Token already used' })
  if (setupHash) await writeAudit(event, 'setup.used')
  await writeAudit(event, 'password.saved')
  await sendAlert(event, 'password-saved')
  return { saved: true }
})
