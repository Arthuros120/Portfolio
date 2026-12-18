export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/content'],
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  css: ['~/assets/css/main.css'],
  content: {
    experimental: { sqliteConnector: 'native' },
  },
  compatibilityDate: '2026-12-18',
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
})
