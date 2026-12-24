import { micromark } from 'micromark'
import { measureCv, type CvEntry } from './shared/content/cv'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'
import { renderErrorPage, staticStyles } from './shared/errors/staticPages'
import { ERROR_BANDS, ERROR_CODES } from './app/utils/errorPages'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'
import { OG_IMAGE, SITE_URL } from './shared/seo'

/** E2E fixture pages, test/fixtures/<Name>Fixture.vue served at /e2e/<name>. */
const fixtures = ['modal', 'anchors', 'bubbles', 'projects', 'recommendations', 'posts']

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/content', '@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap', 'nuxt-schema-org', 'nuxt-umami', 'nuxt-security', 'nuxt-svgo'],
  // Components are sorted in folders by domain (layout, scene, sections…); their names stay the file names.
  components: [{ path: '~/components', pathPrefix: false }],
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      // Accessibility panel settings before first paint (Spec 13), like the theme. Same logic as
      // app/composables/useA11y.ts. Spec 19's CSP must allow it by hash.
      script: [{
        tagPosition: 'head',
        innerHTML: `try{var settings=JSON.parse(localStorage.getItem('a11y')||'{}'),classes=document.documentElement.classList;settings.dys&&classes.add('dys');settings.size===1&&classes.add('fs1');settings.size===2&&classes.add('fs2');settings.hc&&classes.add('hc');settings.rm===true&&classes.add('reduce-motion')}catch{}`,
      }, {
        // The page's first Intl formatter loads the browser's locale data: about 35 ms on a slow phone, which used to
        // land inside the first hydration's long task. Paid here in a task of its own, under the 50 ms that count as
        // blocking (Spec 18, issue 147).
        tagPosition: 'head',
        innerHTML: `setTimeout(function(){try{new Intl.DateTimeFormat(document.documentElement.lang).format(0)}catch(error){}})`,
      }],
    },
  },
  css: ['~/assets/css/main.css', '~/assets/scss/site.scss'],
  // One base URL for canonical, hreflang, Open Graph and the sitemap (Spec 15), read by the Nuxt SEO modules.
  site: { url: SITE_URL, name: 'Arthur Hamelin' },
  content: {
    experimental: { sqliteConnector: 'native' },
  },
  // CSS only for the Nuxt UI components the app uses, and no prose theme (content is YAML, nothing renders Markdown):
  // the full theme made a 260 KB stylesheet that the first style pass paid for (issue 102).
  ui: { prose: false, experimental: { componentDetection: true } },
  runtimeConfig: {
    // Whether the sharing images exist (Spec 15): a preview build may lack them, the production guard requires them.
    public: { ogImages: Object.values(OG_IMAGE).every(image => existsSync(fileURLToPath(new URL(`./public${image}`, import.meta.url)))) },
  },
  // The legal notice is noindex (Spec 15): the robots module tags it and the sitemap leaves it out.
  routeRules: {
    // lastmod is the content's last change (Spec 15). With one sitemap per locale, a route rule is what reaches both.
    '/': { sitemap: { lastmod: contentLastChange() } },
    '/en': { sitemap: { lastmod: contentLastChange() } },
    '/mentions-legales': { robots: false },
    '/en/legal-notice': { robots: false },
    // Cache rules of the node server (Spec 15, decision 53): hashed build files never change; pages, robots and
    // sitemaps change with each release, so they are checked again on every visit; media for a day.
    '/**': { headers: { 'cache-control': 'no-cache' } },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/cv/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/projects/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/about/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/og/**': { headers: { 'cache-control': 'public, max-age=86400' } },
  },
  // No app manifest: the site has no client-side route rules and checks for no new deployment, and the manifest
  // costs a request and its code on every visit (Spec 18 budgets, decision 64).
  experimental: { appManifest: false },
  compatibilityDate: '2026-12-18',
  nitro: {
    // Pages, scripts and styles also written as .br and .gz at build; the server sends the one the browser accepts
    // (GreenIT, issue 49): nothing compresses in front of the container.
    compressPublicAssets: { gzip: true, brotli: true },
    prerender: {
      routes: ['/', '/en', '/mentions-legales', '/en/legal-notice', ...(process.env.E2E_FIXTURES === 'true' ? fixtures.map(fixture => `/e2e/${fixture}`) : [])],
    },
  },
  typescript: {
    strict: true,
  },
  hooks: {
    /**
     * Puts the static error pages' handler before Nuxt's own (server/error-pages.ts): Nuxt sets its handler before
     * this hook runs, and Nitro tries the handlers in order.
     * @param config The Nitro config being built.
     */
    'nitro:config'(config) {
      const handler = fileURLToPath(new URL('./server/error-pages.ts', import.meta.url))
      config.errorHandler = [handler, ...[config.errorHandler ?? []].flat()]
    },
    // Test pages for the e2e suite, built only when E2E_FIXTURES=true (CI preview build), never in production.
    /**
     * Adds the fixture pages of the e2e suite.
     * @param pages The pages Nuxt found in `app/pages`.
     */
    'pages:extend'(pages) {
      if (process.env.E2E_FIXTURES !== 'true') return
      for (const fixture of fixtures) {
        const file = `${fixture[0]!.toUpperCase()}${fixture.slice(1)}Fixture.vue`
        pages.push({ name: `e2e-${fixture}`, path: `/e2e/${fixture}`, file: fileURLToPath(new URL(`./test/fixtures/${file}`, import.meta.url)) })
      }
    },
    /**
     * Gives the e2e build a stand-in CV where `cv.yaml` points, so the smoke test can follow the link (Spec 16). Never in
     * production: there the content guard requires Arthur's real files.
     * @param nitro The Nitro instance, which knows the output folder.
     */
    'nitro:build:public-assets'(nitro) {
      writeErrorPages(nitro.options.output.publicDir)
      if (process.env.E2E_FIXTURES !== 'true' || !cvOffered()) return
      for (const locale of ['fr', 'en']) {
        const file = join(nitro.options.output.publicDir, 'cv', `arthur-hamelin-cv-${locale}.pdf`)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, '%PDF-1.4\n% E2E stand-in, not a CV\n%%EOF\n')
      }
    },
    /**
     * Keeps the scene's worker out of the page's preloads: only the worker loads it, after the first paint, and a
     * module preload would fetch and compile it on the main thread before the LCP (Specs 04, 18). No chunk is
     * prefetched: the parts hydrated at idle fetch their own chunk then, and the details, the dialogs and the drawings
     * load with their first opening. A prefetch hint costs a head node and, for a chunk used later, a second request
     * (EcoIndex, #146; Spec 18).
     * @param manifest The client build's manifest.
     */
    'build:manifest'(manifest) {
      for (const chunk of Object.values(manifest)) {
        if (chunk.file.includes('worker-')) chunk.preload = false
        chunk.prefetch = false
      }
    },
    /**
     * Turns the Markdown of the project descriptions into HTML at build (Spec 05: headings and styled text, no Markdown
     * parser shipped to the browser). micromark escapes raw HTML, so the YAML cannot inject markup. Drops the consent
     * date of every recommendation: it proves the author's agreement to Arthur and never reaches a page (Spec 20).
     * Measures the CV files for their download label (Spec 16).
     * @param context The parsed file of Nuxt Content.
     */
    'content:file:afterParse'(context) {
      if (context.collection.name === 'cv') measureCv(context.content as unknown as Record<'fr' | 'en', CvEntry>, fileURLToPath(new URL('./public', import.meta.url)))
      if (context.collection.name === 'path') {
        for (const step of (context.content as { path?: { recommendations?: { consent?: string }[] }[] }).path ?? []) {
          for (const recommendation of step.recommendations ?? []) delete recommendation.consent
        }
      }
      if (context.collection.name !== 'projects') return
      for (const project of (context.content as { projects?: { description: Record<string, string> }[] }).projects ?? []) {
        project.description = Object.fromEntries(Object.entries(project.description).map(([locale, text]) => [locale, micromark(text)]))
      }
    },
  },
  eslint: {
    config: {
      // JSDoc rules come with @nuxt/eslint (eslint-plugin-jsdoc): no extra dependency (Spec 18, decision 34).
      tooling: { jsdoc: true, unicorn: false, regexp: false },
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
    // Absolute hreflang and canonical links (Spec 15).
    baseUrl: SITE_URL,
    strategy: 'prefix_except_default',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
    ],
    // The server sends `/` to the visitor's language (server/language.ts) and the browser stores each switch in the
    // `lang` cookie (app/plugins/lang-cookie.client.ts): the module's own detection would redirect after the
    // prerendered French page had loaded (Spec 11, decision 55).
    detectBrowserLanguage: false,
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
  robots: {
    // The static error pages and the e2e fixtures are never indexed (Spec 15).
    disallow: ['/errors/', '/e2e/'],
  },
  // Only the nodes of shared/content/jsonLd.ts, with the identifiers of Spec 06, and on the home pages only.
  schemaOrg: { defaults: false },
  // Spec 19: strict CSP with the hashes of the inline scripts, computed at prerender. It is written in each page's
  // <meta> (for any static host) and, through Nitro's route rules, sent as a header by the server (#47), which adds the
  // directives a <meta> cannot carry (frame-ancestors). Every origin here has a reason in Spec 19.
  security: {
    // Pages rendered on request (the 404) carry a nonce; prerendered pages keep their hashes (decision 53).
    nonce: true,
    sri: true,
    ssg: { meta: true, hashScripts: true, hashStyles: false, nitroHeaders: true, exportToPresets: false },
    // A static site with no form and no API: the request middlewares have nothing to guard.
    rateLimiter: false,
    requestSizeLimiter: false,
    xssValidator: false,
    corsHandler: false,
    allowedMethodsRestricter: false,
    removeLoggers: false,
    headers: {
      contentSecurityPolicy: {
        'default-src': ['\'none\''],
        'script-src': ['\'self\'', '\'strict-dynamic\'', '\'nonce-{{nonce}}\''],
        'script-src-attr': ['\'none\''],
        // Trade-off accepted by Arthur (Spec 19): Vue and Nuxt UI set inline styles.
        'style-src': ['\'self\'', '\'unsafe-inline\''],
        'img-src': ['\'self\'', 'data:'],
        'font-src': ['\'self\''],
        // Project videos (Spec 05) are self-hosted files.
        'media-src': ['\'self\''],
        'connect-src': ['\'self\'', 'https://gateway.umami.is'],
        'worker-src': ['\'self\''],
        'frame-src': ['\'none\''],
        'manifest-src': ['\'self\''],
        'base-uri': ['\'none\''],
        'object-src': ['\'none\''],
        'form-action': ['\'none\''],
        'frame-ancestors': ['\'none\''],
        // No upgrade-insecure-requests: every address is relative and HSTS already keeps the site on HTTPS, while
        // WebKit applies it to http://localhost too, which broke every test page in Safari.
        'upgrade-insecure-requests': false,
      },
      strictTransportSecurity: { maxAge: 63072000, includeSubdomains: true },
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      // fullscreen stays allowed for the site itself: the lightbox's videos use it.
      permissionsPolicy: { 'fullscreen': ['self'], 'camera': [], 'microphone': [], 'geolocation': [], 'payment': [], 'usb': [], 'browsing-topics': [] },
      crossOriginOpenerPolicy: 'same-origin',
      crossOriginResourcePolicy: 'same-origin',
      // Not set on purpose (Spec 19): no cross-origin isolation needed, X-XSS-Protection is deprecated. interest-cohort
      // (FLoC) is gone from browsers and from the module's types.
      crossOriginEmbedderPolicy: false,
      xXSSProtection: false,
      xFrameOptions: 'DENY',
    },
  },
  // One sitemap per locale, with hreflang alternates, listed in sitemap.xml.
  sitemap: { exclude: [/^\/(en\/)?e2e\//] },
  // Umami Cloud, cookieless (Spec 17): on in a production build given UMAMI_WEBSITE_ID (a public value) only, never in
  // dev or preview. No script is downloaded: the module sends to Umami Cloud's endpoint itself.
  // The static drawings are SVG files of app/assets/svg/, inlined as components (they follow the theme's CSS variables,
  // which an <img> cannot) and optimised by SVGO at build. Their ids, classes and groups carry the bands' gradients and
  // animations (bands.css), so SVGO keeps them.
  svgo: {
    defaultImport: 'component',
    autoImportPath: './assets/svg/',
    global: false,
    dts: true,
    svgoConfig: {
      plugins: [{
        name: 'preset-default',
        params: { overrides: { cleanupIds: false, collapseGroups: false, moveElemsAttrsToGroup: false, moveGroupAttrsToElems: false, inlineStyles: false } },
      }],
    },
  },
  umami: {
    enabled: !!process.env.UMAMI_WEBSITE_ID && process.env.ALLOW_PLACEHOLDERS !== 'true' && process.env.NODE_ENV === 'production',
    id: process.env.UMAMI_WEBSITE_ID ?? '',
    host: 'https://gateway.umami.is',
    // Views and events are sent by app/plugins/analytics.client.ts, which honours Do Not Track.
    autoTrack: false,
    excludeQueryParams: true,
  },
})

/**
 * Writes the static error pages the server sends by itself (Spec 15, issue 41): `errors/<lang>/<code>.html` for 404,
 * 500, 403 and 503 in both languages, self-contained, from the in-app page's drawings, tokens and words.
 * @param publicDir The output folder of the public files.
 */
function writeErrorPages(publicDir: string) {
  /**
   * Reads a file of the repository.
   * @param path The file's path from the repository's root.
   * @returns Its text.
   */
  const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
  const styles = staticStyles(read('./app/assets/css/main.css'), read('./app/assets/css/bands.css'))
  const email = parse(read('./content/legal.yaml')).publisher.email as string
  for (const lang of ['fr', 'en'] as const) {
    const { error } = JSON.parse(read(`./i18n/locales/${lang}.json`))
    for (const code of ERROR_CODES) {
      const words = { code: error.code.replace('{code}', code), title: error[code].title, text: error[code].text.replace('{email}', email), action: error[code].action, home: error.home }
      const file = join(publicDir, 'errors', lang, `${code}.html`)
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, renderErrorPage({ code, lang, words, art: read(`./app/assets/svg/bands/${ERROR_BANDS[code]}.svg`), home: lang === 'fr' ? '/' : '/en', styles }))
    }
  }
}

/**
 * The date of the content's last change, for the sitemap's lastmod (Spec 15).
 * @returns The ISO date of the last commit that touched `content/`, or today outside a git checkout.
 */
function contentLastChange() {
  try {
    return execSync('git log -1 --format=%cs -- content', { encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10)
  }
  catch {
    return new Date().toISOString().slice(0, 10)
  }
}

/**
 * Whether `content/cv.yaml` offers a CV: while it does not, the e2e build gets no stand-in either, so the tests see
 * the site as production serves it (Spec 16).
 * @returns False when the YAML says `offered: false`.
 */
function cvOffered() {
  return parse(readFileSync(new URL('./content/cv.yaml', import.meta.url), 'utf8')).offered !== false
}
