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
  fonts: {
    // Self-hosted, never loaded from a CDN (Specs 12, 17): files come from the @fontsource npm
    // package, so the build needs no font service. Chewy, Apache 2.0 licence.
    // Text stays in the system stack until Arthur picks a text face: one web font only (Spec 18).
    families: [{ name: 'Chewy', provider: 'npm', weights: [400], styles: ['normal'], subsets: ['latin'] }],
    defaults: { weights: [400], subsets: ['latin'] },
    // The font names live in CSS variables, so the accessibility panel can swap them.
    processCSSVariables: true,
    providers: { google: false, googleicons: false, bunny: false, fontshare: false, fontsource: false, adobe: false },
  },
  i18n: {
    // French first, English second (Spec 11). Each locale is its own prerendered URL: / and /en.
    defaultLocale: 'fr',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
    ],
    // Detection on the root entry only, once: the choice is stored in a functional cookie and always wins.
    // Any language other than French falls back to English (Arthur, 2026-12-10).
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'lang',
      redirectOn: 'root',
      fallbackLocale: 'en',
    },
    // The site is static: no server-side redirect while prerendering, detection runs in the browser.
    experimental: { nitroContextDetection: false },
    // Smaller client runtime (Spec 18 JavaScript budget): no global components or directives.
    bundle: { fullInstall: false },
  },
})
