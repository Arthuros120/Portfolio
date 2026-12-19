/**
 * Runs the deferred hydrations (app/utils/hydrateWhenIdle.ts) before a language switch or a navigation, so a page
 * that changes before the browser is idle, like the language redirect of a first visit, only updates hydrated
 * components. A component hydrated after the switch would keep its French attributes (aria-label, title).
 */
export default defineNuxtPlugin((nuxtApp) => {
  // The redirect starts in app:mounted, before Vue has queued the deferred hydrations: one task later they are.
  nuxtApp.hook('i18n:beforeLocaleSwitch', async () => {
    await new Promise(resolve => setTimeout(resolve))
    hydrateDeferred()
  })
  useRouter().beforeEach(() => {
    hydrateDeferred()
  })
})
