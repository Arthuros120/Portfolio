export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/content', '@nuxtjs/i18n'],
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  css: ['~/assets/css/main.css'],
  content: {
    experimental: { sqliteConnector: 'native' },
  },
  compatibilityDate: '2026-12-18',
  nitro: {
    prerender: { routes: ['/', '/en'] },
  },
  typescript: {
    strict: true,
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
  i18n: {
    // French first, English second (Spec 11). Each locale is its own prerendered URL: / and /en.
    defaultLocale: 'fr',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
    ],
    // Detection runs in app/plugins/i18n-fallback.client.ts, after hydration (Spec 11).
    detectBrowserLanguage: false,
    // The site is static: no server-side redirect while prerendering, detection runs in the browser.
    experimental: { nitroContextDetection: false },
    // Smaller client runtime (Spec 18 JavaScript budget): no global components or directives.
    bundle: { fullInstall: false },
  },
})
