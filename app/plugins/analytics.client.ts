import { collect } from '#build/umami.config.mjs'
import { ORIGIN_PARAMETERS } from '#shared/visitOrigins'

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

/**
 * Counts the view of arrival with its origin. The module can only send every parameter or none, and an address may hold
 * more than an origin: this view is written here, as the module writes the others.
 * @param origin The UTM parameters, as a query.
 */
function trackArrival(origin: string) {
  // The module's own switch, with which Arthur leaves his visits out of the count.
  if (localStorage.getItem('umami.disabled') === '1') return
  void collect({
    type: 'event',
    payload: {
      hostname: location.hostname,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      title: document.title,
      referrer: document.referrer,
      url: `${location.origin}${location.pathname}${origin}`,
    },
  })
}

/** Takes the origin out of the address once the page is ready, so that a copied link does not carry it further. */
function cleanAddress() {
  const router = useRouter()
  const { query, hash } = router.currentRoute.value
  const kept = Object.fromEntries(Object.entries(query).filter(([name]) => !ORIGIN_PARAMETERS.some(parameter => parameter === name)))
  void router.replace({ query: kept, hash })
}

export default defineNuxtPlugin({
  name: 'analytics',
  /**
   * Counts the views and the events once the app runs, unless the visitor declined.
   * @param nuxtApp The Nuxt app.
   */
  setup(nuxtApp) {
    // Never on a page that draws its own frame: the address of the objection page holds a token.
    if (isStandalonePage(location.pathname)) return
    let origin = originQuery(location.search)
    if (origin) onNuxtReady(cleanAddress)
    if (declined()) return
    nuxtApp.hook('page:finish', () => {
      if (origin) trackArrival(origin)
      else umTrackView()
      origin = ''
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
