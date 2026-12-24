import type { NuxtConfig } from 'nuxt/schema'

/**
 * The security headers of nuxt-security (Spec 19): strict CSP with the hashes of the inline scripts, computed at
 * prerender. It is written in each page's <meta> (for any static host) and, through Nitro's route rules, sent as a header
 * by the server (issue 47), which adds the directives a <meta> cannot carry (frame-ancestors). Every origin here has a
 * reason in Spec 19.
 */
export const security: NuxtConfig['security'] = {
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
}
