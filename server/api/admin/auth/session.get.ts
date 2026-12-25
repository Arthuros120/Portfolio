import { defineEventHandler } from 'nuxt/server'
import { requireAreaRequest } from '../../../utils/areaRequest'
import { isFresh, requireSession } from '../../../utils/session'

// What the screens need to know of the open session; its id stays on the server.
export default defineEventHandler(async (event) => {
  requireAreaRequest(event)
  const session = await requireSession(event)
  return { browser: session.browser, createdAt: session.createdAt, expiresAt: session.expiresAt, isFresh: isFresh(session) }
})
