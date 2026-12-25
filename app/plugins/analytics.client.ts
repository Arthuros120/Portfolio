// Umami Cloud counts (Spec 17): page views and the four events the legal notice lists, nothing per scroll or hover.
// The module only runs in a production build with a website ID (nuxt.config.ts); elsewhere its calls do nothing.
// "Do Not Track" and Global Privacy Control are honoured: nothing is sent at all.

/**
 * Whether the visitor asked not to be tracked.
 * @returns True under "Do Not Track" or Global Privacy Control.
 */
function declined() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean }
  return browser.doNotTrack === '1' || browser.globalPrivacyControl === true
}

export default defineNuxtPlugin({
  name: 'analytics',
  /**
   * Counts the views and the events once the app runs, unless the visitor declined.
   * @param nuxtApp The Nuxt app.
   */
  setup(nuxtApp) {
    // The private area is never counted; no link leads from the site to it, nor back without a new load.
    if (declined() || location.pathname.startsWith('/admin')) return
    nuxtApp.hook('page:finish', () => {
      umTrackView()
    })
    document.addEventListener('click', (event) => {
      const name = clickEvent(event.target as Element | null)
      if (name) umTrackEvent(name)
    }, { capture: true, passive: true })
    // A project opens through its query parameter (Spec 02), from a card or a deep link alike.
    useRouter().afterEach((to, from) => {
      const project = to.query.project
      if (typeof project === 'string' && project !== from.query.project) umTrackEvent('project', { id: project })
    })
  },
})
