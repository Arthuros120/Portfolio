import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { contentLastChange } from './config/contentLastChange'
import { inlineScripts } from './config/inlineScripts'
import { privateAreaRules } from './config/privateArea'
import { security } from './config/security'
import { OG_IMAGE, SITE_URL } from './shared/seo'
import { CARD_PATH, siteLinkFrom } from './shared/visitOrigins'

export default defineNuxtConfig({
  // The site's own modules, in modules/, are added by Nuxt after these.
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxt/content', '@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap', 'nuxt-schema-org', 'nuxt-umami', 'nuxt-security', 'nuxt-svgo', 'nuxt-auth-utils', 'nuxt-email-renderer'],
  $development: {
    // The private area on this machine, with the database of compose.yaml: nothing here is a secret.
    runtimeConfig: {
      databaseUrl: 'postgres://portfolio:portfolio@localhost:5432/portfolio',
      ipHashKey: 'development',
      suppressionKey: 'development',
      adminSetupToken: 'setup-token-of-the-development-server-only-0000',
      adminOrigin: 'http://localhost:3000',
      // Safari keeps no Secure cookie from http://localhost, and the prefix `__Host-` asks for one (WebKit bug 232088).
      session: { name: 'development-session', cookie: { secure: false } },
      // Mailpit, of compose.yaml: the e-mails are read on http://localhost:8025 and never leave.
      mail: { from: 'bonjour@site.example', host: 'localhost', port: 1025, password: 'development' },
    },
  },
  // The screens of the private area are not routes of their own: app/pages/admin.vue finds them, so that the public
  // pages, which carry the list of the routes, do not grow with each screen (Spec 21). The pages that print the CVs
  // exist only in the builds that ask for them (modules/print-pages.ts).
  pages: { pattern: ['**/*.vue', '!admin/**', '!print/**'] },
  // Components are sorted in folders by domain (layout, scene, sections…); their names stay the file names.
  components: [{ path: '~/components', pathPrefix: false }],
  // Composables and utilities are sorted in folders too, and auto-imported from all of them.
  imports: { dirs: ['~/composables/**', '~/utils/**'] },
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      script: inlineScripts,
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
    // Address of the private area's database (Spec 21), given at run time by NUXT_DATABASE_URL: a secret, never built in.
    databaseUrl: '',
    // Key of the hashed visitor addresses, and the token that registers the first passkey: NUXT_IP_HASH_KEY and
    // NUXT_ADMIN_SETUP_TOKEN, secrets too. Without the database and its keys, the private area does not exist.
    ipHashKey: '',
    // Key of the hashed addresses of the people who objected (Spec 21), NUXT_SUPPRESSION_KEY: never changed, or they are
    // forgotten.
    suppressionKey: '',
    adminSetupToken: '',
    // What the daily run of the retention sends (server/api/internal/purge.post.ts), NUXT_PURGE_SECRET. Without it the
    // route does not exist.
    purgeSecret: '',
    // The only origin the private area answers under; the passkeys are bound to its domain.
    adminOrigin: SITE_URL,
    // The mailbox the e-mails leave from (Spec 22): NUXT_MAIL_FROM, its address and its user name, NUXT_MAIL_HOST and
    // NUXT_MAIL_PASSWORD, a secret. With NUXT_MAIL_FOLDER they are written in that folder and never leave: tests.
    // Without either, nothing is sent.
    mail: { from: '', folder: '', host: '', port: 465, password: '' },
    // The provider of the first draft of a letter (Spec 26): NUXT_ANTHROPIC_API_KEY, a secret without which the feature is not
    // there, and NUXT_ANTHROPIC_MODEL to change the model.
    anthropic: { apiKey: '', model: 'claude-opus-5-6' },
    // The sealed cookie of the session (Spec 21); its limits are read from the database (server/utils/session.ts).
    session: { name: '__Host-session', maxAge: 12 * 60 * 60, cookie: { sameSite: 'strict', httpOnly: true, secure: true, path: '/' } },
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
    // The QR code of the printed business card (Spec 17); a temporary redirect, so that its tag may change one day. The
    // address has no host: staging stays on staging.
    [CARD_PATH]: { redirect: { to: siteLinkFrom('card').replace(SITE_URL, ''), statusCode: 302 } },
    // The files behind the link previews (Spec 29): the pages are served at the address of the link, not there.
    '/_previews/**': { robots: false },
    // Cache rules of the node server (Spec 15, decision 53): hashed build files never change; pages, robots and
    // sitemaps change with each release, so they are checked again on every visit, and so are the CVs, which Arthur may
    // withdraw; media for a day.
    '/**': { headers: { 'cache-control': 'no-cache' } },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    // The CVs are for who comes to the site, not for the results of a search engine (Spec 29).
    '/cv/**': { headers: { 'x-robots-tag': 'noindex' } },
    '/projects/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/about/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    '/og/**': { headers: { 'cache-control': 'public, max-age=86400' } },
    // The images and the typeface of the e-mails are read from the reader's mail app, so from another origin (Spec 22).
    '/mail/**': { headers: { 'cache-control': 'public, max-age=86400', 'access-control-allow-origin': '*' } },
    ...privateAreaRules,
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
      routes: ['/', '/en', '/mentions-legales', '/en/legal-notice'],
    },
  },
  typescript: {
    strict: true,
  },
  // Server side only: its browser part would add code and a request to every public page.
  auth: { webAuthn: true, serverUtilsOnly: true },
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
    // The scan reads the components by default; some composables name icons too (useSocialLinks), and an icon it misses
    // is not drawn.
    clientBundle: { scan: { globInclude: ['**/*.{vue,jsx,tsx,md,mdc,mdx,yml,yaml}', 'app/composables/**/*.ts'] } },
    serverBundle: 'local',
    // Drawings of the mockup that Lucide lacks (the accessibility button).
    customCollections: [{ prefix: 'site', dir: './app/assets/icons' }],
  },
  // The e-mails of the private area (Spec 22). The code highlighter of the module would weigh on the server for nothing.
  nuxtEmailRenderer: { emailsDir: 'server/emails', codeHighlighting: false },
  robots: {
    // The static error pages and the e2e fixtures are never indexed (Spec 15).
    disallow: ['/errors/', '/e2e/', '/print/'],
  },
  // Only the nodes of shared/content/jsonLd.ts, with the identifiers of Spec 06, and on the home pages only.
  schemaOrg: { defaults: false },
  security,
  // One sitemap per locale, with hreflang alternates, listed in sitemap.xml.
  sitemap: { exclude: [/^\/(en\/)?(e2e|print)\//] },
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
  // Umami Cloud, cookieless (Spec 17): on in a production build given UMAMI_WEBSITE_ID (a public value) only, never in
  // dev or preview. No script is downloaded: the module sends to Umami Cloud's endpoint itself.
  umami: {
    enabled: !!process.env.UMAMI_WEBSITE_ID && process.env.ALLOW_PLACEHOLDERS !== 'true' && process.env.NODE_ENV === 'production',
    id: process.env.UMAMI_WEBSITE_ID ?? '',
    host: 'https://gateway.umami.is',
    // Views and events are sent by app/plugins/analytics.client.ts, which honours Do Not Track.
    autoTrack: false,
    // Only the origin of a visit is kept, by the same plugin.
    excludeQueryParams: true,
  },
})
