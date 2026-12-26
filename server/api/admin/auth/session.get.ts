import { defineAdminHandler } from '../../../utils/defineAdminHandler'
import { isFresh } from '../../../utils/session'

// What the screens need to know of the open session; its id stays on the server.
export default defineAdminHandler({}, (_event, { session }) => (
  { browser: session.browser, createdAt: session.createdAt, expiresAt: session.expiresAt, isFresh: isFresh(session) }
))
