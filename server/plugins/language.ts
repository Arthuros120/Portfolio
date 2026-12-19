import language from '../language'

/**
 * Puts the home page's language redirect (server/language.ts) first in the server's stack: `/` is a prerendered
 * file, and Nitro's static files handler, registered before any server middleware, would serve it untouched.
 * @param nitroApp The running Nitro app.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.h3App.stack.unshift({ route: '', handler: defineEventHandler(language) })
})
