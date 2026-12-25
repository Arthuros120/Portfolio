import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { openSessions, sessionFingerprint } from '../../../utils/session'

// The open sessions of the security screen (Spec 21).
export default defineAdminHandler({}, async (_event, { session }) => (await openSessions()).map(({ id, browser, createdAt, lastSeenAt, expiresAt }) => (
  { id: sessionFingerprint(id), browser, createdAt, lastSeenAt, expiresAt, isCurrent: id === session.id }
)))
