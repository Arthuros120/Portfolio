import { defineEventHandler } from 'nuxt/server'
import { requireAreaRequest } from '../../../utils/areaRequest'
import { writeAudit } from '../../../utils/audit'
import { requireSession, revokeSession } from '../../../utils/session'

// Sign-out (Spec 21, flow 5).
export default defineEventHandler(async (event) => {
  requireAreaRequest(event)
  const session = await requireSession(event)
  await revokeSession(session.id)
  await clearUserSession(event)
  await writeAudit(event, 'session.closed')
  return { signedOut: true }
})
