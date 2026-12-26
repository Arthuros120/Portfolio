/**
 * Whether the current page is an annex page, away from the home page's sections: a page whose meta sets `annex`
 * (the legal notice, Spec 17) or an error page (Spec 15).
 * @returns A computed flag.
 */
export function useAnnexPage() {
  const route = useRoute()
  const error = useError()
  return computed(() => Boolean(route.meta.annex || error.value))
}

/**
 * Links to a section of the home page from any page: a bare anchor on the home page itself, so the page scrolls
 * without a navigation, and the localized home path followed by the anchor on the annex pages. The link belongs in a
 * NuxtLink: a plain one loads the whole site again, without the wave between two pages (Spec 02).
 * @returns A function that gives the link to a section from its id, or to the top of the page from `top`.
 */
export function useHomeAnchor() {
  const annex = useAnnexPage()
  const localePath = useLocalePath()
  return (id: string) => {
    if (!annex.value) return `#${id}`
    return id === 'top' ? localePath('index') : `${localePath('index')}#${id}`
  }
}
