import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { revokeSession } from '../../../utils/session'

// Sign-out (Spec 21, flow 5).
export default defineAdminHandler({}, async (event, { session }) => {
  await revokeSession(session.id)
  await clearUserSession(event)
  await writeAudit(event, 'session.closed')
  return { signedOut: true }
})
