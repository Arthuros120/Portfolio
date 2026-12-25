import { writeAudit } from '../../../utils/audit'
import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { revokeAllSessions } from '../../../utils/session'

// “Se déconnecter partout”: ends every session, this one too (Spec 21, flow 5).
export default defineAdminHandler({ fresh: true }, async (event) => {
  await revokeAllSessions()
  await clearUserSession(event)
  await writeAudit(event, 'session.revoked')
  return { revoked: true }
})
