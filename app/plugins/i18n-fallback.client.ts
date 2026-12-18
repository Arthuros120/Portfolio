/**
 * Nuxt i18n tries its fallback locale only after the route's own locale, and the root URL is
 * French, so a browser in neither French nor English would stay in French. Spec 11 wants English
 * for it (Arthur, 2026-12-10): on the first visit to the root, without a stored choice, switch once.
 * Runs before Nuxt i18n so the cookie is read before i18n writes it.
 */
export default defineNuxtPlugin({
  name: 'i18n-fallback',
  enforce: 'pre',
  setup(nuxtApp) {
    const firstVisit = !/(?:^|; )lang=/.test(document.cookie)
    const speaksSiteLanguage = navigator.languages.some(l => /^(fr|en)\b/i.test(l))
    if (!firstVisit || speaksSiteLanguage || location.pathname !== '/') return
    nuxtApp.hook('app:mounted', () => nuxtApp.$i18n.setLocale('en'))
  },
})
