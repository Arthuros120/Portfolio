import { createError, defineEventHandler, setResponseStatus } from 'nuxt/server'
import { areaPath, isOpenRoute } from '../utils/areaPath'
import { isAreaOpen, requireAreaRequest } from '../utils/areaRequest'
import { withoutDetails } from '../utils/areaErrors'
import { findSession, requireSession } from '../utils/session'
import { isSetupOpen } from '../utils/setupToken'

// Deny by default (Spec 21, “Access control”): everything under /admin and /api/admin is refused without a session,
// whether the address exists or not, except the short list of areaPath.ts. Each route checks again by itself.
export default defineEventHandler(event => withoutDetails(async () => {
  const area = areaPath(event.url.pathname)
  if (!area) return
  if (area.isApi) {
    requireAreaRequest(event)
    if (!isOpenRoute(area.path)) await requireSession(event)
    return
  }
  // The pages: one empty shell for every address, in which the browser draws the sign-in screen. The status says that
  // it was refused; the shell says nothing of the address, so a pasted link reveals nothing (Spec 29).
  // A page under another spelling (`/Admin`) would miss the headers of the area, which go by the exact path.
  const isExact = /^\/admin(?:\/|$)/.test(event.url.pathname)
  if (!isAreaOpen() || !isExact || (area.path === '/admin/setup' && !await isSetupOpen())) throw createError({ status: 404, message: 'Not found' })
  if (!await findSession(event)) setResponseStatus(event, 401)
}))
