export default defineNuxtConfig({
  modules: ['@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
    },
  },
  typescript: {
    strict: true,
  },
  compatibilityDate: '2026-12-18',
})
