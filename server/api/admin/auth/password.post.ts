import { createError } from 'nuxt/server'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { checkPassword, passwordAnswer } from '../../../utils/passwordSignIn'
import { createSession } from '../../../utils/session'

// Sign-in by password and code (Spec 21, flow 8). One answer for every refusal, set up or not.
export default defineAdminHandler({ body: passwordAnswer, open: true }, async (event, { body }) => {
  if (!await checkPassword(event, 'password.opened', body)) throw createError({ status: 401, message: 'Sign-in refused' })
  await createSession(event, null)
  return { verified: true }
})
