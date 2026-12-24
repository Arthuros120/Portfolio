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
 * without a navigation, and the localized home path followed by the anchor on the annex pages.
 * @returns A function that gives the link to a section from its id.
 */
export function useHomeAnchor() {
  const annex = useAnnexPage()
  const localePath = useLocalePath()
  return (id: string) => (annex.value ? `${localePath('index')}#${id}` : `#${id}`)
}
