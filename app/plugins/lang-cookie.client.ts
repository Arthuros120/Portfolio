/**
 * Keeps the visitor's language choice (Spec 11): every switch is stored in the functional cookie `lang` (Spec 17: no
 * consent needed), which the server reads to send `/` to the right language (server/language.ts, decision 55).
 * Nuxt i18n's detectBrowserLanguage stays off: the server decides before the page is sent, so nothing is left to do
 * in the browser but remember the choice.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const lang = useCookie<string | null>('lang', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: location.protocol === 'https:' })
  nuxtApp.hook('i18n:localeSwitched', ({ newLocale }) => {
    lang.value = newLocale
  })
})
