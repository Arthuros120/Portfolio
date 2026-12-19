// The clicks Umami counts (Spec 17), apart from the plugin so a unit test can check them.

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
