import { createError } from 'nuxt/server'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { checkPassword, passwordAnswer } from '../../../utils/passwordSignIn'
import { refreshSession } from '../../../utils/session'

// Fresh sign-in by password and code (Spec 21, flow 4). Not a 401: the session goes on, and the screen must not take a
// mistyped code for its end.
export default defineAdminHandler({ body: passwordAnswer }, async (event, { body, session }) => {
  if (!await checkPassword(event, 'password.confirmed', body)) throw createError({ status: 403, message: 'Check refused' })
  await refreshSession(session.id)
  return { verified: true }
})
