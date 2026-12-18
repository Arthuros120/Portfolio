/**
 * Language detection (Spec 11), done here instead of by Nuxt i18n's detectBrowserLanguage:
 * the module redirects before hydration, so the prerendered French page hydrates in English and
 * attributes (aria-label, title) keep their French values. Here detection runs once the app is
 * mounted, as a normal locale switch.
 * - On the root only: the stored choice wins; otherwise the first of the browser's languages that
 *   the site speaks; a browser in neither French nor English gets English (Arthur, 2026-12-10).
 * - Every switch is stored in localStorage, like the theme: the site sets no cookie (Spec 17).
 */
export default defineNuxtPlugin((nuxtApp) => {
  const key = 'lang'
  nuxtApp.hook('i18n:localeSwitched', ({ newLocale }) => {
    localStorage.setItem(key, newLocale)
  })
  nuxtApp.hook('app:mounted', () => {
    if (location.pathname !== '/') return
    const spoken = navigator.languages.map(l => l.slice(0, 2).toLowerCase()).find(l => l === 'fr' || l === 'en')
    if ((localStorage.getItem(key) ?? spoken ?? 'en') === 'en') nuxtApp.$i18n.setLocale('en')
  })
})
