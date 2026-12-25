import { createError } from 'nuxt/server'
import { z } from 'zod'
import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { openSessions, revokeSession, sessionFingerprint } from '../../../utils/session'

// Ends one session from another browser: its next request is refused (Spec 21, flow 3). This
// browser's own session ends with the sign-out.
export default defineAdminHandler({ params: z.strictObject({ id: z.hash('sha256') }), fresh: true }, async (event, { params, session }) => {
  const revoked = (await openSessions()).find(({ id }) => id !== session.id && sessionFingerprint(id) === params.id)
  if (!revoked) throw createError({ status: 404, message: 'Not found' })
  await revokeSession(revoked.id)
  await writeAudit(event, 'session.revoked', revoked.browser)
  return { revoked: true }
})
