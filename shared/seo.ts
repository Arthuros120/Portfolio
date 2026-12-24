/** The site's one public base URL (Spec 15): canonical, hreflang, Open Graph, sitemap and JSON-LD derive from it. */
export const SITE_URL = 'https://arthurhamelin.fr'

/**
 * The sharing image of each locale, 1200×630, a static file in `public/` (Spec 15). Arthur provides them; the
 * placeholder guard blocks a production build while one is missing (Spec 14).
 */
export const OG_IMAGE = { fr: '/og/og-fr.png', en: '/og/og-en.png' } as const
