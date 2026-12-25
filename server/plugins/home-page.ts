import type { H3Event } from 'h3'
import previews from '#link-previews'
import staticFiles from 'nitropack/runtime/internal/static'
import language from '../language'
import { previewFile } from '../link-previews'

const files = new Map(previews)

/**
 * Answers a link to a project or a step with its variant of the home page. Nitro's own handler serves the file, with
 * its compression and its cache tags, from a copy of the event that has the file's path: the request itself keeps its
 * address, by which its security headers are found.
 * @param event The request.
 * @returns The page, or nothing for any other request.
 */
function linkPreview(event: H3Event) {
  const file = previewFile(event.path, files)
  if (file) return staticFiles(Object.create(event, { path: { value: file } }))
}

/**
 * Puts what the home page needs from the server ahead of Nitro's static files handler, which is registered before any
 * server middleware and would serve the prerendered `/` untouched: the language redirect (server/language.ts) first of
 * all, then the link previews (server/link-previews.ts), after the route rules, whose headers they need.
 * @param nitroApp The running Nitro app.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.h3App.stack.splice(1, 0, { route: '', handler: defineEventHandler(linkPreview) })
  nitroApp.h3App.stack.unshift({ route: '', handler: defineEventHandler(language) })
})
