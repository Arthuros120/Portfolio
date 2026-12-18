import { fileURLToPath } from 'node:url'

/** E2E fixture pages, test/fixtures/<Name>Fixture.vue served at /e2e/<name>. */
const fixtures = ['modal', 'anchors']

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/content', '@nuxtjs/i18n'],
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      // Accessibility panel settings before first paint (Spec 13), like the theme. Same logic as
      // app/composables/useA11y.ts. Spec 19's CSP must allow it by hash.
      script: [{
        tagPosition: 'head',
        innerHTML: `try{var s=JSON.parse(localStorage.getItem('a11y')||'{}'),c=document.documentElement.classList;s.dys&&c.add('dys');s.size===1&&c.add('fs1');s.size===2&&c.add('fs2');s.hc&&c.add('hc');s.rm===true&&c.add('reduce-motion')}catch(e){}`,
      }],
    },
  },
  css: ['~/assets/css/main.css', '~/assets/scss/site.scss'],
  content: {
    experimental: { sqliteConnector: 'native' },
  },
  compatibilityDate: '2026-12-18',
  nitro: {
    prerender: {
      routes: ['/', '/en', ...(process.env.E2E_FIXTURES === 'true' ? fixtures.map(f => `/e2e/${f}`) : [])],
      // The legal notice page comes with issue #40: remove this line then.
      ignore: ['/mentions-legales', '/en/legal-notice'],
    },
  },
  typescript: {
    strict: true,
  },
  hooks: {
    // Test pages for the e2e suite, built only when E2E_FIXTURES=true (CI preview build), never in production.
    'pages:extend'(pages) {
      if (process.env.E2E_FIXTURES !== 'true') return
      for (const f of fixtures) {
        const file = `${f[0]!.toUpperCase()}${f.slice(1)}Fixture.vue`
        pages.push({ name: `e2e-${f}`, path: `/e2e/${f}`, file: fileURLToPath(new URL(`./test/fixtures/${file}`, import.meta.url)) })
      }
    },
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
    families: [
      { name: 'Chewy', provider: 'npm', weights: [400], styles: ['normal'], subsets: ['latin'] },
      // Dyslexia-friendly face of the accessibility panel (Spec 13), downloaded only when switched on.
      { name: 'Atkinson Hyperlegible', provider: 'npm', weights: [400, 700], styles: ['normal'], subsets: ['latin'], preload: false },
    ],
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
    // Detection and the `lang` cookie live in app/plugins/i18n-fallback.client.ts, after hydration (Spec 11).
    detectBrowserLanguage: false,
    // The site is static: no server-side redirect while prerendering, detection runs in the browser.
    experimental: { nitroContextDetection: false },
    // Smaller client runtime (Spec 18 JavaScript budget): no global components or directives.
    bundle: { fullInstall: false },
  },
  icon: {
    // Icons are bundled at build, never fetched from the Iconify API (no CDN, Specs 07, 19).
    provider: 'none',
    fallbackToApi: false,
    clientBundle: { scan: true },
    serverBundle: 'local',
    // Drawings of the mockup that Lucide lacks (the accessibility button).
    customCollections: [{ prefix: 'site', dir: './app/assets/icons' }],
  },
})
