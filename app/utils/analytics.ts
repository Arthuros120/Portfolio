import { ORIGIN_PARAMETERS } from '#shared/visitOrigins'

// What Umami counts (Spec 17), apart from the plugin so a unit test can check it.

/** The longest value kept of a tag: ours are short words, and anyone can write an address. */
const TAG_LENGTH = 50

/**
 * The origin written in the address of arrival, alone: any other parameter (an open project, the identifier a social
 * network adds to a link) stays out of the count.
 * @param search The query of the address.
 * @returns The UTM parameters as a query, or an empty text without any.
 */
export function originQuery(search: string): string {
  const given = new URLSearchParams(search)
  const kept = new URLSearchParams()
  for (const name of ORIGIN_PARAMETERS) {
    const value = given.get(name)
    if (value) kept.set(name, value.slice(0, TAG_LENGTH))
  }
  return kept.size ? `?${kept}` : ''
}

/** The social networks of the footer and the contact (Spec 10), whose links count as an outbound social click. */
const SOCIAL_HOSTS = ['github.com', 'www.linkedin.com', 'linkedin.com', 'www.instagram.com', 'instagram.com']

/**
 * The event a click counts as, if any: a CV download, the contact's e-mail button, a social profile.
 * @param target The clicked element.
 * @returns The event's name, or null.
 */
export function clickEvent(target: Element | null): string | null {
  const link = target?.closest('a[href]') as HTMLAnchorElement | null
  if (!link) return null
  if (link.hasAttribute('download') && link.pathname.startsWith('/cv/')) return 'cv-download'
  if (link.protocol === 'mailto:' && link.closest('#contact')) return 'mail'
  if (SOCIAL_HOSTS.includes(link.hostname)) return 'social'
  return null
}
