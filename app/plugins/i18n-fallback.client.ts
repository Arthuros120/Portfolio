/**
 * Language detection (Spec 11). Nuxt i18n's detectBrowserLanguage is off: on a prerendered site its
 * route middleware redirects before hydration, so the French HTML hydrates as English and attributes
 * (aria-label, title) keep their French values, and its fallbackLocale never applies on the French
 * root. Here detection runs once the app is mounted, as a normal locale switch.
 * - On the root only: the stored choice wins, then the browser's language (the module's own
 *   useBrowserLocale), then English (Arthur, 2026-12-10).
 * - Every switch is stored in the functional cookie `lang` (Spec 17: no consent needed).
 */
export default defineNuxtPlugin((nuxtApp) => {
  const lang = useCookie<string | null>('lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: location.protocol === 'https:' })
  nuxtApp.hook('i18n:localeSwitched', ({ newLocale }) => {
    lang.value = newLocale
  })
  nuxtApp.hook('app:mounted', () => {
    if (location.pathname !== '/') return
    if ((lang.value ?? useBrowserLocale() ?? 'en') === 'en') nuxtApp.$i18n.setLocale('en')
  })
})
