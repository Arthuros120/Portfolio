export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui'],
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
    },
  },
  css: ['~/assets/css/main.css'],
  compatibilityDate: '2026-12-18',
  typescript: {
    strict: true,
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
})
