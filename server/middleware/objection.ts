import { createError, defineEventHandler } from 'nuxt/server'
import { decodedPath } from '../utils/areaPath'
import { isAreaOpen } from '../utils/areaRequest'

// The objection page exists only with the private area, whose e-mails link to it (Spec 22). Under another spelling
// (`/Opposition`), which the page router accepts, it would miss its headers, which go by the exact path.
export default defineEventHandler((event) => {
  if (!/^(?:\/(?:en|fr))?\/opposition(?:\/|$)/.test(decodedPath(event.url.pathname))) return
  const isExact = /^(?:\/en)?\/opposition\/[\w-]+$/.test(event.url.pathname)
  if (!isAreaOpen() || !isExact) throw createError({ status: 404, message: 'Not found' })
})
