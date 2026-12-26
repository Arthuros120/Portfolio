import type { NuxtConfig } from 'nuxt/schema'

/** Ten minutes, in milliseconds. */
const TEN_MINUTES = 600_000

/**
 * A limit of requests per visitor. The address is the one Scaleway writes itself: the limiter's default would believe
 * `X-Forwarded-For`, which a visitor can forge (Spec 21, “Client address”).
 * @param tokensPerInterval How many requests one address may send in ten minutes.
 * @returns The rule, for a route.
 */
const limit = (tokensPerInterval: number) => ({ rateLimiter: { tokensPerInterval, interval: TEN_MINUTES, ipHeader: 'x-real-ip', headers: false } })

/** What every answer of the area says to caches, search engines and the next site (Spec 19). */
const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow, noarchive', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' }

/**
 * The page a person objects on (Specs 19 and 22), the only form of the public site: its address holds a token, which must
 * stay in no cache, no search engine, no measure and no referrer. Sixty requests: mail applications object for several
 * people from one address.
 */
const objectionRules = {
  headers,
  robots: headers['x-robots-tag'],
  security: {
    ...limit(60),
    headers: { referrerPolicy: 'no-referrer' as const, contentSecurityPolicy: { 'connect-src': ['\'self\''], 'form-action': ['\'self\''] } },
  },
}

/**
 * The rules of the private area (Specs 19 and 21), apart from those of the public pages, which they do not touch. The
 * access itself is refused by server/middleware/admin.ts and by each route.
 */
export const privateAreaRules: NonNullable<NuxtConfig['routeRules']> = {
  '/admin/**': {
    // Drawn by the browser: the page holds no data, whoever asks for it.
    ssr: false,
    robots: headers['x-robots-tag'],
    headers,
    security: {
      headers: {
        referrerPolicy: 'no-referrer',
        contentSecurityPolicy: {
          // Rendered on request, so the scripts carry a nonce. The area is not measured: no Umami here.
          'connect-src': ['\'self\''],
          'form-action': ['\'self\''],
          // Previews of the e-mails and of the CVs.
          'frame-src': ['\'self\''],
          'img-src': ['\'self\'', 'data:', 'blob:'],
        },
      },
    },
  },
  '/opposition/**': objectionRules,
  '/en/opposition/**': objectionRules,
  '/api/admin/**': { headers, security: limit(600) },
  // Sending, testing, reading again: a day holds twenty e-mails.
  '/api/admin/mails/**': { security: limit(60) },
  // Called once a day by the timer of Scaleway, with its own secret.
  '/api/internal/**': { headers, security: limit(20) },
  // Ten tries: each one takes two requests, the challenge and its answer.
  '/api/admin/auth/authenticate': { security: limit(20) },
  '/api/admin/auth/register': { security: limit(20) },
  // Ten tries, in one request each.
  '/api/admin/auth/password': { security: limit(10) },
  '/api/admin/auth/confirm-password': { security: limit(10) },
  '/api/admin/auth/register-password': { security: limit(10) },
}
