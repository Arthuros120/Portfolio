import { SITE_URL } from './seo'

// Where a visit comes from (Spec 17): a link to the site put in a document carries a fixed tag Umami counts. The tag
// names the kind of document, never a person, a company or one sending: every copy holds the same address.

/** The documents whose link to the site is tagged: the source, the medium and the campaign Umami shows. */
const ORIGINS = {
  cv: { source: 'cv', medium: 'pdf', campaign: 'application' },
  letter: { source: 'letter', medium: 'pdf', campaign: 'application' },
  email: { source: 'email', medium: 'email', campaign: 'application' },
} as const

/** The query parameters Umami reads as the origin of a visit. */
export const ORIGIN_PARAMETERS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

/**
 * The address of the site for a link in a document. The words of the link keep the bare address.
 * @param origin The document.
 * @param path The path of the page, for a home page other than the French one.
 * @returns The page's address, with its tag.
 */
export function siteLinkFrom(origin: keyof typeof ORIGINS, path = '/'): string {
  const { source, medium, campaign } = ORIGINS[origin]
  return `${SITE_URL}${path}?utm_source=${source}&utm_medium=${medium}&utm_campaign=${campaign}`
}

/**
 * An address made by `siteLinkFrom`, to be read as it is: its tag would only clutter a text.
 * @param address The address.
 * @returns The address without its tag; any other address unchanged.
 */
export const withoutOrigin = (address: string) => address.replace(/\?utm_source=.*$/, '')
